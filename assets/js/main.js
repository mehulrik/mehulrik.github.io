const quoteGroups = document.querySelectorAll("[data-weekly-quotes]");

const getWeekNumber = (date) => {
  const start = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - start) / 86400000);
  return Math.floor((days + start.getDay()) / 7);
};

quoteGroups.forEach((group) => {
  const cards = Array.from(group.querySelectorAll("[data-quote-card]"));
  if (!cards.length) return;

  const activeIndex = getWeekNumber(new Date()) % cards.length;
  cards.forEach((card, index) => {
    card.hidden = index !== activeIndex;
  });
});

