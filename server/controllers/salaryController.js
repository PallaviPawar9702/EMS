import Salary from "../models/Salary.js";
import Employee from "../models/Employee.js";

const addSalary = async (req, res) => {
  try {
    const { employeeId, basicSalary, allowances, deductions, payDate } =
      req.body;

    const totalSalary =
      Number(basicSalary) + Number(allowances) - Number(deductions);

    const newSalary = new Salary({
      employeeId,
      basicSalary,
      allowances,
      deductions,
      netSalary: totalSalary,
      payDate,
    });

    await newSalary.save();

    return res.status(200).json({ success: true });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: "Salary add server error" });
  }
};

const getSalary = async (req, res) => {
  try {
    const { id, role } = req.params;
    let salary;
    if (role === "admin") {
      salary = await Salary.find({ employeeId: id }).populate(
        "employeeId",
        "employeeId"
      );
    } else {
      const employee = await Employee.findOne({ userId: id });
      salary = await Salary.find({ employeeId: employee._id }).populate(
        "employeeId",
        "employeeId"
      );
    }
    return res.status(200).json({ success: true, salary });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: "Salary get server error" });
  }
};

const getAllSalaries = async (req, res) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, error: "Admin access required." });
  }

  try {
    const salaryRecords = await Salary.find().sort({ payDate: -1 }).lean();
    const employeeIds = [
      ...new Set(
        salaryRecords
          .map((record) => record.employeeId?.toString())
          .filter(Boolean)
      ),
    ];
    const employees = await Employee.find({ _id: { $in: employeeIds } })
      .populate("userId", "name email profileImage")
      .populate("department", "dep_name")
      .lean();
    const employeesById = new Map(
      employees.map((employee) => [employee._id.toString(), employee])
    );
    const salary = salaryRecords.map((record) => {
      const employeeReference = record.employeeId?.toString() || "";
      return {
        ...record,
        employeeReference,
        employeeId: employeesById.get(employeeReference) || null,
      };
    });

    return res.status(200).json({ success: true, salary });
  } catch (error) {
    console.error("Salary list error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Salary list server error" });
  }
};

export { addSalary, getSalary, getAllSalaries };
