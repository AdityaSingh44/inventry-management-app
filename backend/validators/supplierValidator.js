export const validateSupplier = (data) => {
  const errors = [];

  if (
    !data.supplierName ||
    data.supplierName.trim() === ""
  ) {
    errors.push("Supplier Name is required.");
  }

  if (
    data.email &&
    !/^\S+@\S+\.\S+$/.test(data.email)
  ) {
    errors.push("Invalid Email.");
  }

  return errors;
};