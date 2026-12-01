export const getNetSalary = (record) =>
  Number(
    record.netSalary ??
      Number(record.basicSalary || 0) +
        Number(record.allowances || 0) -
        Number(record.deductions || 0)
  );

export const calculateEmployeeCompensationMetrics = (employees) => {
  const totalSalary = employees.reduce((total, employee) => {
    const salary = Number(employee.salary || 0);
    return total + (Number.isFinite(salary) ? salary : 0);
  }, 0);

  return {
    totalSalary,
    employeeCount: employees.length,
    averageSalary: employees.length ? totalSalary / employees.length : 0,
  };
};

const calculateSalaryMetrics = (records) => {
  const totalNetPaid = records.reduce(
    (total, record) => total + getNetSalary(record),
    0
  );

  return {
    totalNetPaid,
    paymentRecordCount: records.length,
    averageNetPayment: records.length ? totalNetPaid / records.length : 0,
  };
};

export default calculateSalaryMetrics;
