export const formatDateTime = (date) => {
  // this formats a date to a more readable format
  // e.g., January 1, 2023, 10:00 AM
  const dateObj = new Date(date);
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return dateObj.toLocaleDateString(undefined, options);
};
