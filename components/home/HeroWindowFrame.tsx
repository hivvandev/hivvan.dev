export const HERO_WINDOW_VIEW_BOX = "0 0 960 380";

type HeroWindowFrameProps = {
  classNameRoot: "hero-intro" | "hero-toolbox";
};

export function HeroWindowFrame({
  classNameRoot,
}: HeroWindowFrameProps) {
  return (
    <>
      <path
        className={`${classNameRoot}-shadow`}
        d="M40 40H920L936 56V340L920 356H40L24 340V56Z"
      />
      <path
        className={`${classNameRoot}-surface`}
        d="M16 8H896L912 24V308L896 324H16L0 308V24Z"
      />
      <path
        className={`${classNameRoot}-rule`}
        d="M0 84H912"
      />
    </>
  );
}
