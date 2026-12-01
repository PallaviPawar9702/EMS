import mongoose from "mongoose";
import Employee from "./Employee.js";
import Leave from "./Leave.js";
import Salary from "./Salary.js";


const departmentSchema = new mongoose.Schema({
  dep_name: {type: String, required: true},
  description: {type: String},
  createdAt: {type: Date, default: Date.now},
  updatedAt: {type: Date, default: Date.now},
})

departmentSchema.pre("findOneAndDelete", async function () {
  const department = await this.model.findOne(this.getFilter()).select("_id");
  if (!department) return;

  const employeeIds = await Employee.distinct("_id", {
    department: department._id,
  });

  await Promise.all([
    Leave.deleteMany({ employeeId: { $in: employeeIds } }),
    Salary.deleteMany({ employeeId: { $in: employeeIds } }),
    Employee.deleteMany({ department: department._id }),
  ]);
})

const Department = mongoose.model("Department", departmentSchema)
export default Department;