/* Reviews page: approved customer reviews */
function reviewsPage() {
  return banner(bannerImg("reviews") || bannerImg("shop"), "Customer Reviews", "What our customers say about Zyphora") + `
  <div class="row between" style="margin-bottom:18px"><p class="muted">${D.reviews.length} approved review(s)</p>
    <a class="btn" href="account.html#reviews">Write a review</a></div>
  <div class="grid">${D.reviews.map(reviewCard).join("") || `<p class="muted">No reviews yet. Be the first!</p>`}</div>`;
}
window.PAGE = reviewsPage;
render();
