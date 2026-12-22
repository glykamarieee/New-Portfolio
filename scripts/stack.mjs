// npm run stack: prints everything in content/skills.ts by category.
import { skills } from "../content/skills.ts";
import { stackText } from "../lib/stack.ts";

console.log(stackText(skills));
