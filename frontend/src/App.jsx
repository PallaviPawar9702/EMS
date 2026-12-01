import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StyleSheetManager } from "styled-components";
import LoadingState from "./components/ui/LoadingState";

const Login = lazy(() => import("./pages/Login"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const EmployeeDashboard = lazy(() => import("./pages/EmployeeDashboard"));
const PrivateRoutes = lazy(() => import("./utils/PrivateRoutes"));
const RoleBaseRoutes = lazy(() => import("./utils/RoleBaseRoutes"));
const AdminSummary = lazy(() => import("./components/dashboard/AdminSummary"));
const DepartmentList = lazy(() => import("./components/departments/DepartmentList"));
const AddDepartment = lazy(() => import("./components/departments/AddDepartment"));
const EditDepartment = lazy(() => import("./components/departments/EditDepartment"));
const EmployeeList = lazy(() => import("./components/employee/List"));
const AddEmployee = lazy(() => import("./components/employee/Add"));
const EmployeeView = lazy(() => import("./components/employee/View"));
const EditEmployee = lazy(() => import("./components/employee/Edit"));
const AddSalary = lazy(() => import("./components/salary/Add"));
const SalaryList = lazy(() => import("./components/salary/List"));
const ViewSalary = lazy(() => import("./components/salary/View"));
const EmployeeSummary = lazy(() => import("./components/EmployeeDashboard/Summary"));
const LeaveList = lazy(() => import("./components/leave/List"));
const AddLeave = lazy(() => import("./components/leave/Add"));
const Setting = lazy(() => import("./components/EmployeeDashboard/Setting"));
const LeaveTable = lazy(() => import("./components/leave/Table"));
const LeaveDetails = lazy(() => import("./components/leave/Details"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));

const shouldForwardProp = (prop, target) =>
  typeof target !== "string" || (prop !== "minWidth" && prop !== "right");

function App() {
  return (
    <StyleSheetManager shouldForwardProp={shouldForwardProp}>
      <BrowserRouter>
        <Suspense fallback={<main className="login-shell"><LoadingState label="Loading workspace..." /></main>}>
          <Routes>
          <Route path="/" element={<Navigate to="/admin-dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route
            path="/admin-dashboard"
            element={
              <PrivateRoutes>
                <RoleBaseRoutes requiredRole={["admin"]}>
                  <AdminDashboard />
                </RoleBaseRoutes>
              </PrivateRoutes>
            }
          >
            <Route index element={<AdminSummary />} />
            <Route path="departments" element={<DepartmentList />} />
            <Route path="add-department" element={<AddDepartment />} />
            <Route path="department/:id" element={<EditDepartment />} />
            <Route path="employees" element={<EmployeeList />} />
            <Route path="add-employee" element={<AddEmployee />} />
            <Route path="employees/:id" element={<EmployeeView />} />
            <Route path="employees/edit/:id" element={<EditEmployee />} />
            <Route path="employees/salary/:id" element={<ViewSalary />} />
            <Route path="salary" element={<SalaryList />} />
            <Route path="salary/add" element={<AddSalary />} />
            <Route path="leaves" element={<LeaveTable />} />
            <Route path="leaves/:id" element={<LeaveDetails />} />
            <Route path="employees/leaves/:id" element={<LeaveList />} />
            <Route path="setting" element={<Setting />} />
          </Route>
          <Route
            path="/employee-dashboard"
            element={
              <PrivateRoutes>
                <RoleBaseRoutes requiredRole={["admin", "employee"]}>
                  <EmployeeDashboard />
                </RoleBaseRoutes>
              </PrivateRoutes>
            }
          >
            <Route index element={<EmployeeSummary />} />
            <Route path="profile/:id" element={<EmployeeView />} />
            <Route path="leaves/:id" element={<LeaveList />} />
            <Route path="add-leave" element={<AddLeave />} />
            <Route path="salary/:id" element={<ViewSalary />} />
            <Route path="setting" element={<Setting />} />
          </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </StyleSheetManager>
  );
}

export default App;
