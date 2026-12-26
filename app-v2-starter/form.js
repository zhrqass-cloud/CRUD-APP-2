
// The form and the buttons of a post: publish, edit, rename, delete.

async function submitForm(event) {
  event.preventDefault();

  submitButton.disabled = true;
  formMessage.textContent = "";

  const author = authorInput.value;
  const title = titleInput.value;
  const text = textInput.value;

  try {
    if (editingId === null) {

      // Create a new post (POST)
      const post = await sendJson("/posts", "POST", {
        author,
        title,
        text
      });

      saveKey(post.id, post.key);
      localStorage.setItem("newsAuthor", author);

    } else {

      // Edit an existing post (PUT)
      await sendJson(
        "/posts/" + editingId,
        "PUT",
        { title, text },
        getKeys()[editingId]
      );
    }

    resetForm();
    await loadPosts();

  } catch (error) {
    formMessage.textContent = error.message;

  } finally {
    submitButton.disabled = false;
  }
}


// Start editing a post
function startEdit(post) {
  editingId = post.id;
  formTitle.textContent = "Edit post";
  submitButton.textContent = "Save";
  cancelButton.hidden = false;
  authorInput.disabled = true;

  authorInput.value = post.author;
  titleInput.value = post.title;
  textInput.value = post.text;

  updateTextCount();
  updatePostPreview();

  titleInput.focus();
}


// Reset the form
function resetForm() {
  editingId = null;
  formTitle.textContent = "New post";
  submitButton.textContent = "Publish";
  cancelButton.hidden = true;
  authorInput.disabled = false;

  authorInput.value = localStorage.getItem("newsAuthor") || "";
  titleInput.value = "";
  textInput.value = "";
  formMessage.textContent = "";

  updateTextCount();
  updatePostPreview();
}


// Update character counter
function updateTextCount() {
  textCount.textContent =
    `${textInput.value.length} / ${textInput.maxLength}`;
}


// Rename a post (PATCH)
async function renamePost(post) {
  const title = prompt("New title:", post.title);

  if (title === null) {
    return;
  }

  try {
    await sendJson(
      "/posts/" + post.id,
      "PATCH",
      { title },
      getKeys()[post.id]
    );

    await loadPosts();

  } catch (error) {
    showError(error.message);
  }
}


// Delete a post (DELETE)
async function deletePost(id) {
  if (!confirm("Delete this post?")) {
    return;
  }

  try {
    await request("/posts/" + id, {
      method: "DELETE",
      headers: {
        "X-Post-Key": getKeys()[id]
      }
    });

    if (editingId === id) {
      resetForm();
    }

    // Remove the deleted post's key
    const keys = getKeys();
    delete keys[id];
    localStorage.setItem("newsKeys", JSON.stringify(keys));

    await loadPosts();

  } catch (error) {
    showError(error.message);
  }
}


// Extra Feature: Live Post Preview
// Allows users to see how their post will look before publishing.
// The preview updates automatically while typing.
// It also displays the author, title, and post text.

function updatePostPreview() {
  postPreview.innerHTML = "";

  const title = titleInput.value.trim();
  const text = textInput.value.trim();
  const author = authorInput.value.trim();

  if (!title && !text) {
    return;
  }

  const previewTitle = createElement("h3", title || "Post title");
  const previewText = createElement("p", text || "Post text");
  const previewAuthor = createElement(
    "small",
    "Preview by " + (author || "Your name")
  );

  postPreview.append(
    previewTitle,
    previewText,
    previewAuthor
  );
}
