export const useStaff = (user) => {
  if (!user) {
    return false;
  }
  const roles = user.roles;
  const isAdmin = roles.includes("STAFF") || roles.includes("ADMIN");
  return isAdmin;
};

export const useAdmin = (user) => {
  if (!user) {
    return false;
  }
  const roles = user.roles;
  const isAdmin = roles.includes("ADMIN");
  return isAdmin;
};
