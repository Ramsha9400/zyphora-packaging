/* Blog page: list and single post */
function blog(id) {
  if (id) {
    const p = D.posts.find(x => String(x.id) === String(id));
    if (!p) return banner(bannerImg("blog"), "Post not found", "This article does not exist.");
    return banner(p.img || bannerImg("blog"), p.title, p.date) + `
      <article class="card post"><p>${E(p.text)}</p><p><a href="blog.html"><b>← Back to blog</b></a></p></article>`;
  }
  return banner(bannerImg("blog"), "Blog", "Packaging and brand tips") + `<div class="grid">${D.posts.map(postTile).join("")}</div>`;
}
window.PAGE = () => blog(new URLSearchParams(location.search).get("id"));
render();
