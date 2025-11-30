import gsap from "gsap";

export function horizontalLoop(items, config = {}) {
  items = gsap.utils.toArray(items);
  config = config || {};

  let tl = gsap.timeline({
    repeat: -1,
    paused: !!config.paused,
    defaults: { ease: "none" }
  });

  let widths = [];
  let xPercents = [];
  let totalWidth = 0;

  items.forEach((el, i) => {
    let w = el.offsetWidth;
    widths[i] = w;
    xPercents[i] = (parseFloat(gsap.getProperty(el, "x", "px")) / w) * 100 || 0;
    totalWidth += w;
  });

  gsap.set(items, {
    xPercent: (i) => xPercents[i]
  });

  let curX = 0;

  items.forEach((el, i) => {
    let distance = widths[i];

    tl.to(
      el,
      {
        xPercent: xPercents[i] - ((distance / widths[i]) * 100),
        duration: distance / (config.speed || 100),
      },
      0
    );
  });

  return tl;
}
