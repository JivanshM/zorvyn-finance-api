import app from "./app";
import { config } from "./config";

app.listen(config.port, () => {
  console.log(`Zorvyn Finance API running on http://localhost:${config.port}`);
  console.log(`API Documentation: http://localhost:${config.port}/api/docs`);
});
