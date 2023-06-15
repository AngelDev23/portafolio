import cors from "cors";

const development = (app) => {
  app.use(cors());
};

export default development;
