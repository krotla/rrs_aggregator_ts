import { setUser, readConfig } from "./config";

function main() {
  setUser("Kornelek");
  const config = readConfig();
  console.log(config);
}

main();