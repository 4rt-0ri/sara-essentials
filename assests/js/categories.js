const TYPES = {
  earrings: ["Dangle", "Hooped", "Stud"],
  rings: ["Band", "Statement", "Stone"],
  necklaces: ["Chains", "Chokers", "Pendants"],
  elegant: ["Bangles", "Chain", "Cuffed"],
  charm: ["Beaded", "Charm"]
};

function fillTypes(select, category, value) {
  select.innerHTML = '<option value="">Type</option>' +
    (TYPES[category] || []).map(t => `<option>${t}</option>`).join("");
  select.value = value || "";
}