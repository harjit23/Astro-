import Hero from "../modules/Hero.astro";
import Placeholder from "../modules/Placeholder.astro";

export const moduleMap = {
  Acf_Hero: Hero,
};
export function getComponent(name: string) {
  return moduleMap[name] || Placeholder;
}
