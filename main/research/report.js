const topics = Array.from(document.querySelectorAll("details.topic"));
const expandTool = document.querySelector(".expand-tool");

function updateExpandTool() {
  expandTool.textContent = topics.every(topic => topic.open)
    ? "Collapse all sections"
    : "Expand all sections";
}

function revealTarget(hash) {
  if (!hash) return;
  const target = document.getElementById(hash.slice(1));
  const topic = target?.closest("details.topic");
  if (topic && !topic.open) {
    topic.open = true;
    target.scrollIntoView({block: "start", behavior: "instant"});
  }
}

expandTool.hidden = false;
expandTool.addEventListener("click", () => {
  const expand = topics.some(topic => !topic.open);
  topics.forEach(topic => { topic.open = expand; });
  updateExpandTool();
});
topics.forEach(topic => topic.addEventListener("toggle", updateExpandTool));
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) revealTarget(link.hash);
});
window.addEventListener("hashchange", () => revealTarget(location.hash));
revealTarget(location.hash);
updateExpandTool();

let printState;
window.addEventListener("beforeprint", () => {
  printState = topics.map(topic => topic.open);
  topics.forEach(topic => { topic.open = true; });
});
window.addEventListener("afterprint", () => {
  if (printState) topics.forEach((topic, index) => { topic.open = printState[index]; });
  printState = undefined;
  updateExpandTool();
});
