import axios from "axios";
import {
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  KeyRound,
  ListTodo,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Play,
  Plus,
  UserRound,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TASK_API_URL = `${API_URL}/api/tasks`;
const LEAVE_API_URL = `${API_URL}/api/leave-requests`;
const LEAVE_TYPE_API_URL = `${API_URL}/api/leave-types`;

function MyDashboard() {
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState("");

  // Completed tasks section
  const [showCompletedTasks, setShowCompletedTasks] = useState(false);

  // Self-service task creation states
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);
  const [createTaskMessage, setCreateTaskMessage] = useState("");
  const [createTaskError, setCreateTaskError] = useState("");
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
  });

  // Task status updating
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Change password states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Request leave states
  const [showLeaveRequest, setShowLeaveRequest] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveTypesLoading, setLeaveTypesLoading] = useState(false);
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaveMessage, setLeaveMessage] = useState("");
  const [leaveError, setLeaveError] = useState("");

  const [leaveData, setLeaveData] = useState({
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // Fetch assigned tasks
  const fetchMyTasks = useCallback(async () => {
    try {
      setTasksLoading(true);

      const response = await axios.get(TASK_API_URL, {
        withCredentials: true,
      });

      setMyTasks(response.data.tasks || []);
    } catch (err) {
      console.error("Task loading error:", err);
      setMyTasks([]);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  // Fetch employee profile
  useEffect(() => {
    const fetchMyProfile = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/auth/me`, {
          withCredentials: true,
        });

        setEmployee(response.data.user.employee);
      } catch (err) {
        console.error("Profile loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load your profile. Please log in again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyProfile();
    fetchMyTasks();
  }, [fetchMyTasks]);

  // Handle password input
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setPasswordMessage("");
    setPasswordError("");
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await axios.post(
        `${API_URL}/api/auth/change-password`,
        passwordData,
        { withCredentials: true },
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully.",
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Change password error:", err);

      setPasswordError(
        err.response?.data?.message ||
          "Unable to change password. Please try again.",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // Open leave request modal and load leave types
  const handleOpenLeaveRequest = async () => {
    setLeaveMessage("");
    setLeaveError("");
    setShowLeaveRequest(true);
    setLeaveTypesLoading(true);

    try {
      const response = await axios.get(LEAVE_TYPE_API_URL, {
        withCredentials: true,
      });

      const returnedTypes =
        response.data.leaveTypes || response.data.leaveType || response.data;

      setLeaveTypes(Array.isArray(returnedTypes) ? returnedTypes : []);
    } catch (err) {
      console.error("Leave type loading error:", err);
      setLeaveTypes([]);

      setLeaveError(
        err.response?.data?.message || "Unable to load leave types.",
      );
    } finally {
      setLeaveTypesLoading(false);
    }
  };

  // Handle leave form input
  const handleLeaveInputChange = (e) => {
    const { name, value } = e.target;

    setLeaveData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLeaveMessage("");
    setLeaveError("");
  };

  // Submit leave request
  const handleLeaveSubmit = async (e) => {
    e.preventDefault();

    setLeaveMessage("");
    setLeaveError("");

    if (!employee?._id) {
      setLeaveError("Unable to identify your employee profile.");
      return;
    }

    if (
      !leaveData.leaveTypeId ||
      !leaveData.startDate ||
      !leaveData.endDate ||
      !leaveData.reason.trim()
    ) {
      setLeaveError("Please fill in all fields.");
      return;
    }

    if (leaveData.endDate < leaveData.startDate) {
      setLeaveError("End date cannot be earlier than start date.");
      return;
    }

    try {
      setLeaveSubmitting(true);

      const response = await axios.post(
        LEAVE_API_URL,
        {
          employeeId: employee._id,
          leaveTypeId: leaveData.leaveTypeId,
          startDate: leaveData.startDate,
          endDate: leaveData.endDate,
          reason: leaveData.reason.trim(),
        },
        { withCredentials: true },
      );

      setLeaveMessage(
        response.data.message || "Leave request submitted successfully.",
      );

      setLeaveData({
        leaveTypeId: "",
        startDate: "",
        endDate: "",
        reason: "",
      });
    } catch (err) {
      console.error("Leave request submission error:", err);

      setLeaveError(
        err.response?.data?.message || "Unable to submit leave request.",
      );
    } finally {
      setLeaveSubmitting(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await axios.post(
        `${API_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  };

  // Update task status step by step
  const handleStatusChange = async (taskId, status) => {
    try {
      setUpdatingTaskId(taskId);

      await axios.put(
        `${TASK_API_URL}/${taskId}`,
        { status },
        { withCredentials: true },
      );

      await fetchMyTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update task status.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Handle self-created task form inputs
  const handleNewTaskChange = (e) => {
    const { name, value } = e.target;

    setNewTask((prev) => ({
      ...prev,
      [name]: value,
    }));

    setCreateTaskMessage("");
    setCreateTaskError("");
  };

  // Open create-task modal
  const handleOpenCreateTask = () => {
    setNewTask({
      title: "",
      description: "",
      priority: "Medium",
      dueDate: "",
    });

    setCreateTaskMessage("");
    setCreateTaskError("");
    setShowCreateTask(true);
  };

  // Create task for the logged-in employee
  const handleCreateTask = async (e) => {
    e.preventDefault();

    setCreateTaskMessage("");
    setCreateTaskError("");

    if (!newTask.title.trim()) {
      setCreateTaskError("Task title is required.");
      return;
    }

    try {
      setCreatingTask(true);

      const response = await axios.post(
        TASK_API_URL,
        {
          title: newTask.title.trim(),
          description: newTask.description.trim(),
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
        },
        { withCredentials: true },
      );

      setCreateTaskMessage(
        response.data.message || "Task created successfully.",
      );

      setNewTask({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: "",
      });

      await fetchMyTasks();
    } catch (err) {
      console.error("Create task error:", err);

      setCreateTaskError(
        err.response?.data?.message || "Unable to create task.",
      );
    } finally {
      setCreatingTask(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderCircle className="animate-spin" size={32} />
        <p className="ml-3">Loading your dashboard...</p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-red-600 mb-4">
          {error || "Employee profile not found."}
        </p>

        <button
          onClick={handleLogout}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg cursor-pointer"
        >
          Back to Login
        </button>
      </div>
    );
  }

  const fullName = `${employee.firstName} ${employee.lastName}`;

  // Get today's date in local YYYY-MM-DD format
  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Check whether a task is overdue
  const isOverdue = (task) => {
    if (!task.dueDate || task.status === "Completed") {
      return false;
    }

    const dueDate = String(task.dueDate).slice(0, 10);

    return dueDate < todayDate;
  };

  // Task filtering
  const pendingTasks = myTasks.filter((task) => task.status === "Pending");

  const inProgressTasks = myTasks.filter(
    (task) => task.status === "In Progress",
  );

  const completedTasks = myTasks.filter((task) => task.status === "Completed");

  const activeTasks = myTasks.filter(
    (task) => task.status === "Pending" || task.status === "In Progress",
  );

  // Sort overdue active tasks to the top
  const sortedActiveTasks = [...activeTasks].sort((a, b) => {
    return Number(isOverdue(b)) - Number(isOverdue(a));
  });

  const todoCount = pendingTasks.length;
  const progressCount = inProgressTasks.length;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "No due date";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="relative z-40 border-b border-gray-800 bg-black shadow-sm">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-20 items-center justify-between gap-4 py-3">
            <Link to="/my-dashboard" className="flex shrink-0 items-center">
              <img
                src="/logo.png"
                alt="Company Management System"
                className="h-12 w-auto object-contain sm:h-14"
              />
            </Link>

            <div className="hidden sm:block flex-1 ml-4">
              <p className="text-sm font-medium text-gray-300">
                Employee Portal
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleOpenLeaveRequest}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 sm:px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 cursor-pointer"
              >
                <CalendarDays size={18} />
                <span>Request Leave</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((prev) => !prev)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700 cursor-pointer"
                  title="Profile menu"
                >
                  <UserRound size={21} />
                </button>

                {showProfileMenu && (
                  <>
                    <button
                      type="button"
                      aria-label="Close profile menu"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setShowProfileMenu(false)}
                    />

                    <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
                      <div className="border-b px-4 py-3">
                        <p className="font-semibold text-gray-800">
                          {fullName}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {employee.email}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          setPasswordMessage("");
                          setPasswordError("");
                          setShowChangePassword(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        <KeyRound size={17} />
                        Change Password
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 sm:px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Create Task Modal */}
      {showCreateTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                  <ListTodo size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Create a Task
                  </h3>
                  <p className="text-sm text-gray-500">
                    Add a task for yourself.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateTask(false)}
                disabled={creatingTask}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Task Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={newTask.title}
                  onChange={handleNewTaskChange}
                  placeholder="Enter task title"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={newTask.description}
                  onChange={handleNewTaskChange}
                  placeholder="Describe what needs to be done..."
                  rows={4}
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={newTask.priority}
                    onChange={handleNewTaskChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={newTask.dueDate}
                    onChange={handleNewTaskChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {createTaskError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {createTaskError}
                </div>
              )}

              {createTaskMessage && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {createTaskMessage}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateTask(false)}
                  disabled={creatingTask}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingTask}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {creatingTask ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Task
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                  <KeyRound size={22} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Change Password
                  </h3>
                  <p className="text-sm text-gray-500">
                    Update your account password.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowChangePassword(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl cursor-pointer"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  minLength={6}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  At least 6 characters.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {passwordError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                  {passwordError}
                </div>
              )}

              {passwordMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm">
                  {passwordMessage}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangePassword(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg cursor-pointer"
                >
                  {passwordLoading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Leave Modal */}
      {showLeaveRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 my-8">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Request Leave
                  </h3>
                  <p className="text-sm text-gray-500">
                    Submit a leave request to your Admin.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLeaveRequest(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl cursor-pointer"
                aria-label="Close leave request"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employee
                </label>

                <input
                  type="text"
                  value={`${employee.firstName} ${employee.lastName} (${employee.employeeId})`}
                  readOnly
                  className="w-full border rounded-lg px-4 py-3 bg-gray-100 text-gray-600 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Leave Type
                </label>

                <select
                  name="leaveTypeId"
                  value={leaveData.leaveTypeId}
                  onChange={handleLeaveInputChange}
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={leaveTypesLoading}
                >
                  <option value="">
                    {leaveTypesLoading
                      ? "Loading leave types..."
                      : "Select leave type"}
                  </option>

                  {leaveTypes
                    .filter((type) => type.isActive !== false)
                    .map((type) => (
                      <option key={type._id} value={type._id}>
                        {type.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={leaveData.startDate}
                    onChange={handleLeaveInputChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>

                  <input
                    type="date"
                    name="endDate"
                    value={leaveData.endDate}
                    onChange={handleLeaveInputChange}
                    min={
                      leaveData.startDate ||
                      new Date().toISOString().split("T")[0]
                    }
                    className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason
                </label>

                <textarea
                  name="reason"
                  value={leaveData.reason}
                  onChange={handleLeaveInputChange}
                  rows={4}
                  placeholder="Explain why you need leave..."
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  required
                />
              </div>

              {leaveError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                  {leaveError}
                </div>
              )}

              {leaveMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm">
                  {leaveMessage}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveRequest(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={leaveSubmitting || leaveTypesLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg cursor-pointer"
                >
                  {leaveSubmitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Request"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Dashboard */}
      <main className="max-w-7xl mx-auto p-6">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome back, {employee.firstName}!
          </h2>

          <p className="text-gray-500 mt-1">
            Here is your personal employee dashboard.
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-blue-100 text-blue-600 p-4 rounded-full">
              <UserRound size={32} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-800">
                {fullName}
              </h3>

              <p className="text-gray-500">
                Employee ID: {employee.employeeId}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProfileItem icon={<Mail />} label="Email" value={employee.email} />
            <ProfileItem
              icon={<Phone />}
              label="Phone"
              value={employee.phone}
            />
            <ProfileItem
              icon={<Building2 />}
              label="Department"
              value={employee.department}
            />
            <ProfileItem
              icon={<MapPin />}
              label="Address"
              value={employee.address}
            />
            <ProfileItem
              icon={<BriefcaseBusiness />}
              label="Joining Date"
              value={
                employee.joiningDate
                  ? new Date(employee.joiningDate).toLocaleDateString()
                  : "Not provided"
              }
            />
          </div>
        </div>

        {/* Assigned Tasks */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <ListTodo className="text-blue-600" size={24} />

                <h3 className="text-xl font-semibold text-gray-800">
                  My Assigned Tasks
                </h3>
              </div>

              <p className="text-sm text-gray-500 mt-1">
                Work assigned to you by the Admin.
              </p>
            </div>

            {/* Task Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenCreateTask}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 cursor-pointer"
              >
                <Plus size={18} />
                Create Task
              </button>

              <button
                type="button"
                onClick={() => setShowCompletedTasks((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 cursor-pointer"
              >
                <CheckCircle2 size={18} />
                {showCompletedTasks ? "Hide Completed" : "Completed Tasks"} (
                {completedTasks.length})
              </button>
            </div>
          </div>

          {/* Task Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <TaskSummary title="Pending" count={todoCount} color="gray" />

            <TaskSummary
              title="In Progress"
              count={progressCount}
              color="blue"
            />
          </div>

          {/* Active Tasks: Pending and In Progress Only */}
          {tasksLoading ? (
            <div className="flex justify-center items-center py-10">
              <LoaderCircle className="animate-spin text-blue-600" size={28} />
              <span className="ml-3 text-gray-500">Loading your tasks...</span>
            </div>
          ) : sortedActiveTasks.length === 0 ? (
            <div className="rounded-lg bg-gray-50 py-12 text-center">
              <ListTodo className="mx-auto mb-3 text-gray-400" size={40} />

              <h4 className="font-semibold text-gray-700">No active tasks</h4>

              <p className="text-sm text-gray-500 mt-1">
                You have no pending or in-progress tasks.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedActiveTasks.map((task) => (
                <div
                  key={task._id}
                  className={`rounded-lg border p-4 transition hover:shadow-md ${
                    isOverdue(task)
                      ? "border-red-400 bg-red-50 shadow-md"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  {/* Overdue Warning */}
                  {isOverdue(task) && (
                    <div className="mb-3 flex items-center gap-2 rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-700">
                      <Clock size={16} />
                      This task is overdue. Please complete it.
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        {task.title}
                      </h4>

                      <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap">
                        {task.description || "No description provided."}
                      </p>
                    </div>

                    <TaskStatusBadge status={task.status} />
                  </div>

                  {/* Priority and Due Date */}
                  <div className="mt-4 flex flex-wrap gap-4 text-xs">
                    <span className="text-gray-500">
                      Priority: {task.priority}
                    </span>

                    <span
                      className={
                        isOverdue(task)
                          ? "font-bold text-red-600"
                          : "text-gray-500"
                      }
                    >
                      Due: {formatDate(task.dueDate)}
                      {isOverdue(task) && " — OVERDUE"}
                    </span>
                  </div>

                  {/* Step-by-step progress button */}
                  <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-sm text-gray-600 font-medium">
                      Update Task Progress
                    </span>

                    {task.status === "Pending" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(task._id, "In Progress")
                        }
                        disabled={updatingTaskId === task._id}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                      >
                        {updatingTaskId === task._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Play size={17} />
                        )}
                        Start Task
                      </button>
                    )}

                    {task.status === "In Progress" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(task._id, "Completed")
                        }
                        disabled={updatingTaskId === task._id}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                      >
                        {updatingTaskId === task._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        Mark as Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Separate Completed Tasks Section */}
          {showCompletedTasks && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50/40 p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Completed Tasks
                  </h3>

                  <p className="text-sm text-gray-500">
                    Your previously completed work.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCompletedTasks(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 cursor-pointer"
                  aria-label="Close completed tasks"
                >
                  <X size={20} />
                </button>
              </div>

              {completedTasks.length === 0 ? (
                <div className="py-8 text-center">
                  <ListTodo className="mx-auto mb-3 text-gray-400" size={36} />

                  <p className="font-medium text-gray-700">
                    No completed tasks yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedTasks.map((task) => (
                    <div
                      key={task._id}
                      className="rounded-lg border border-green-200 bg-white p-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {task.title}
                          </h4>

                          <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap">
                            {task.description || "No description provided."}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                            <span>Priority: {task.priority}</span>
                            <span>Due: {formatDate(task.dueDate)}</span>
                          </div>
                        </div>

                        <TaskStatusBadge status={task.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dashboard Modules */}
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          My Activities
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <DashboardCard
            icon={<CalendarCheck size={26} />}
            title="My Attendance"
            description="View your attendance and attendance records."
            link="/my-attendance"
          />

          <DashboardCard
            icon={<CalendarDays size={26} />}
            title="My Leave"
            description="Submit leave requests and check their status."
            link="/my-leaves"
          />

          <DashboardCard
            icon={<Clock size={26} />}
            title="Leave Balance"
            description="View your available and used leave."
            link="/my-leave-balance"
          />
        </div>
      </main>
    </div>
  );
}

// Profile information
function ProfileItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-blue-600 mt-1">{icon}</div>

      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-medium text-gray-800">{value || "Not provided"}</p>
      </div>
    </div>
  );
}

// Dashboard module card
function DashboardCard({ icon, title, description, link }) {
  return (
    <Link
      to={link}
      className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
    >
      <div className="text-blue-600 mb-4">{icon}</div>
      <h4 className="font-semibold text-gray-800 mb-2">{title}</h4>
      <p className="text-sm text-gray-500">{description}</p>
    </Link>
  );
}

// Task summary card
function TaskSummary({ title, count, color }) {
  const colors = {
    gray: "bg-gray-100 text-gray-700",
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
  };

  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`mt-2 text-2xl font-bold ${colors[color]}`}>{count}</p>
    </div>
  );
}

// Task status badge
function TaskStatusBadge({ status }) {
  const styles = {
    Pending: "bg-gray-100 text-gray-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Completed: "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`w-fit whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || styles.Pending
      }`}
    >
      {status}
    </span>
  );
}

export default MyDashboard;
