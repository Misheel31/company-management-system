import Attendance from "../models/attendanceModel.js";
import Employee from "../models/employeeModel.js";

// Get current Nepal time as a clock string
const getNepalTime = (date = new Date()) =>
  date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

// Get start and end of the current Nepal calendar day
const getNepalDayRange = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year").value);
  const month = Number(parts.find((p) => p.type === "month").value);
  const day = Number(parts.find((p) => p.type === "day").value);

  // Nepal UTC offset is +05:45
  const nepalOffsetMinutes = 5 * 60 + 45;

  const startOfDay = new Date(
    Date.UTC(year, month - 1, day) - nepalOffsetMinutes * 60 * 1000,
  );

  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);

  return { startOfDay, endOfDay };
};

// Check in employee
export const checkInEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const now = new Date();

    const { startOfDay, endOfDay } = getNepalDayRange(now);

    const existingAttendance = await Attendance.findOne({
      employeeId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (existingAttendance) {
      return res.status(409).json({
        message: "Employee has already checked in today",
        attendance: existingAttendance,
      });
    }

    const attendance = await Attendance.create({
      employeeId,
      date: now,
      checkIn: getNepalTime(now),
      status: "Present",
    });

    return res.status(201).json({
      message: "Employee checked in successfully",
      attendance,
    });
  } catch (error) {
    console.error("Check-in error:", error);

    return res.status(500).json({
      message: "Failed to check in employee",
      error: error.message,
    });
  }
};

// Check out employee
export const checkOutEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const now = new Date();

    const { startOfDay, endOfDay } = getNepalDayRange(now);

    const attendance = await Attendance.findOne({
      employeeId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found for today",
      });
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        message: "Employee has already checked out today",
      });
    }

    attendance.checkOut = getNepalTime(now);

    const updatedAttendance = await attendance.save();

    return res.status(200).json({
      message: "Employee checked out successfully",
      attendance: updatedAttendance,
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return res.status(500).json({
      message: "Failed to check out employee",
      error: error.message,
    });
  }
};

// Create attendance manually
export const createAttendance = async (req, res) => {
  try {
    const { employeeId, date, checkIn, checkOut, status, notes } = req.body;

    if (!employeeId || !date || !status) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const existingAttendance = await Attendance.findOne({
      employeeId,
      date,
    });

    if (existingAttendance) {
      return res.status(409).json({
        message: "Attendance record already exists for this employee and date",
      });
    }

    const recordedCheckIn =
      checkIn || (status === "Present" ? getNepalTime() : undefined);

    const attendance = await Attendance.create({
      employeeId,
      date,
      checkIn: recordedCheckIn,
      checkOut,
      status,
      notes,
    });

    return res.status(201).json({
      message: "Attendance record created successfully",
      attendance,
    });
  } catch (error) {
    console.error("Create attendance error:", error);

    return res.status(500).json({
      message: "Failed to create attendance record",
      error: error.message,
    });
  }
};

// Get all attendance records
export const getAttendances = async (req, res) => {
  try {
    const attendances = await Attendance.find()
      .populate("employeeId", "firstName lastName employeeId department")
      .sort({ date: -1 });

    return res.status(200).json({
      count: attendances.length,
      attendances,
    });
  } catch (error) {
    console.error("Get attendances error:", error);

    return res.status(500).json({
      message: "Failed to retrieve attendance records",
      error: error.message,
    });
  }
};

// Get attendance by ID
export const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id).populate(
      "employeeId",
      "firstName lastName employeeId",
    );

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    return res.status(200).json(attendance);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve attendance record",
      error: error.message,
    });
  }
};

// Get attendance records for a specific employee
export const getEmployeeAttendance = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const attendances = await Attendance.find({
      employeeId: req.params.employeeId,
    }).sort({ date: -1 });

    return res.status(200).json({
      count: attendances.length,
      attendances,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve employee attendance records",
      error: error.message,
    });
  }
};

// Update attendance
export const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    const { employeeId, date, checkIn, checkOut, status, notes } = req.body;

    if (employeeId && employeeId !== attendance.employeeId.toString()) {
      const existingEmployee = await Employee.findById(employeeId);

      if (!existingEmployee) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      attendance.employeeId = employeeId;
    }

    if (date !== undefined) attendance.date = date;
    if (checkIn !== undefined) attendance.checkIn = checkIn;
    if (checkOut !== undefined) attendance.checkOut = checkOut;
    if (status !== undefined) attendance.status = status;
    if (notes !== undefined) attendance.notes = notes;

    const updatedAttendance = await attendance.save();

    return res.status(200).json({
      message: "Attendance updated successfully",
      attendance: updatedAttendance,
    });
  } catch (error) {
    console.error("Update attendance error:", error);

    return res.status(500).json({
      message: "Failed to update attendance",
      error: error.message,
    });
  }
};

// Delete attendance
export const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    await Attendance.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    console.error("Delete attendance error:", error);

    return res.status(500).json({
      message: "Failed to delete attendance",
      error: error.message,
    });
  }
};
