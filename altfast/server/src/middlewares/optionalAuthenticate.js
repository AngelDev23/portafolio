import User from "../models/User";
import jwt from "jsonwebtoken";

const optionalAuthenticate = async (req, _, next) => {
  try {
    let { authToken } = req.body;
    if (authToken) {
      authToken = authToken.replace("Bearer ", "");
      jwt.verify(
        authToken,
        process.env.SECRET_KEY,
        async (error, { uuid, password }) => {
          if (!error) {
            const user = await User.findOne({ uuid: uuid, password: password });
            if (user) {
              req.user = user;
            }
          } else {
            console.log(error);
          }
          next();
        }
      );
    } else {
      next();
    }
  } catch (error) {
    next();
    console.log(error);
  }
};

export default optionalAuthenticate;
