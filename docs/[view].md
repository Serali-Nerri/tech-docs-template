---
title: "Full review document"
prev: false
next: false
outline: [2, 3]
---

<script setup>
function printDocument() {
  window.print();
}
</script>

<div class="review-toolbar">
  <p class="review-toolbar-note">
    This view compiles all active documentation chapters in reading order for end-to-end review and PDF export.
  </p>
  <button type="button" class="review-print-btn" @click="printDocument">
    Print / Export PDF
  </button>
</div>

<!-- @content -->
