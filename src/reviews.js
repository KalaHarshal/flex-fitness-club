// Publish only member-approved quotations. Empty clubs omit this section.
export function initReviews(reviews) {
  if (!reviews.length) return;
  const section = document.querySelector("#reviews");
  section.hidden = false;
  const rail = section.querySelector(".quotes");
  const button = section.querySelector("button");
  for (const [index, review] of [...reviews, ...reviews].entries()) {
    const quote = document.createElement("blockquote");
    quote.textContent = review.quote;
    const author = document.createElement("cite");
    author.textContent = review.name;
    quote.append(author);
    if (index >= reviews.length) quote.setAttribute("aria-hidden", "true");
    rail.append(quote);
  }
  button.onclick = rail.onclick = () => {
    button.textContent = rail.classList.toggle("paused")
      ? "Resume reviews"
      : "Pause reviews";
  };
}
