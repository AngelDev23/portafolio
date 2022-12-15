import { isAdmin } from "../utils/utils";

const checkAdmin = (req, res, next) => {
  const user = req.user;
  const hasAccess = isAdmin(user);
  if (!hasAccess) {
    res.status(401).end();
    return;
  }
  next();
};

export default checkAdmin;
