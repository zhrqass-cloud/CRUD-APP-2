
// Showing the list of posts.

function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createButton(text, className, onClick) {
  const button = createElement("button", text);
  button.type = "button";
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}

// Extra Feature: Like Button
// Keeps the user's likes after refreshing the page.

function getLikedPosts() {
  return JSON.parse(localStorage.getItem("newsLikedPosts") || "{}");
}

function saveLikedPosts(likedPosts) {
  localStorage.setItem("newsLikedPosts", JSON.stringify(likedPosts));
}

function createPost(post) {
  const item = document.createElement("li");
  const date = new Date(post.createdAt).toLocaleString();
  const info = createElement("small", post.author + " · " + date);

  // Step 4: Edited label
  if (post.updatedAt !== post.createdAt) {
    const editedSpan = createElement("span", " · edited");
    editedSpan.className = "edited";
    info.append(editedSpan);
  }

  item.append(
    createElement("h3", post.title),
    createElement("p", post.text),
    info
  );

  if (getKeys()[post.id]) {
    const actions = document.createElement("div");
    actions.className = "actions";

    actions.append(
      createButton("Edit", "secondary", () => startEdit(post)),
      createButton("Rename", "secondary", () => renamePost(post)),
      createButton("Delete", "danger", () => deletePost(post.id))
    );

    item.append(actions);
  }

  // Extra Feature: Like Button
  const likedPosts = getLikedPosts();
  let liked = Boolean(likedPosts[post.id]);

  const likeButton = createButton(
    liked ? "❤️ Liked" : "🤍 Like",
    "like-button",
    () => {
      const currentLikes = getLikedPosts();

      if (currentLikes[post.id]) {
        delete currentLikes[post.id];
      } else {
        currentLikes[post.id] = true;
      }

      saveLikedPosts(currentLikes);

      liked = Boolean(currentLikes[post.id]);

      likeButton.textContent = liked
        ? "❤️ Liked"
        : "🤍 Like";
    }
  );

  item.append(likeButton);

  return item;
}

// Step 3: Render posts and show counter
function renderPosts(posts) {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "";

  if (allPosts.length === 0) {
    statusBox.textContent = "No news yet. Write the first one!";
  } else if (posts.length === 0) {
    statusBox.textContent = "No posts match your filters.";
  }

  countBox.textContent = allPosts.length
    ? "Showing " + posts.length + " of " + allPosts.length + " posts"
    : "";

  posts.forEach((post) => list.append(createPost(post)));
}

// Takes all posts and returns only the ones to show.
function getVisiblePosts() {
  let posts = [...allPosts];

  // Step 1: Search by title
  const search = searchInput.value.trim().toLowerCase();

  posts = posts.filter((post) =>
    post.title.toLowerCase().includes(search)
  );

  // Step 2: Sort posts by date
  posts.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  if (sortSelect.value === "newest") {
    posts.reverse();
  }

  // Step 3: Mine only
  if (mineInput.checked) {
    posts = posts.filter((post) => getKeys()[post.id]);
  }

  return posts;
}

function showPosts() {
  renderPosts(getVisiblePosts());
}

function showLoading() {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "Loading...";
  countBox.textContent = "";
}

function showError(message) {
  statusBox.className = "error";
  statusBox.textContent = "Error: " + message + " ";

  statusBox.append(
    createButton("Retry", "secondary", loadPosts)
  );
}

async function loadPosts() {
  showLoading();

  try {
    allPosts = await request("/posts");
    showPosts();
  } catch (error) {
    showError(error.message);
  }
}
