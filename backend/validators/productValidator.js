export const validateProduct = (data) => {
  const errors = [];

  if (!data.productName || data.productName.trim() === "") {
    errors.push("Product Name is required.");
  }

  if (!data.sku || data.sku.trim() === "") {
    errors.push("SKU is required.");
  }

  return errors;
};