// ----------------------- CAROUSEL -----------------------
const cards = document.querySelectorAll(".card");
const nextBtn = document.querySelector(".next");
const prevBtn = document.querySelector(".prev");

let current = 2;
const total = cards.length;

function updateCarousel() {
  if (!total) return;

  const screenWidth = window.innerWidth;

  let offset1 = 350;
  let offset2 = 650;
  let scaleCenter = 1.15;

  // Tablet
  if (screenWidth <= 1024) {
    offset1 = 250;
    offset2 = 450;
    scaleCenter = 1.1;
  }

  // Mobile
  if (screenWidth <= 600) {
    offset1 = 150;
    offset2 = 280;
    scaleCenter = 1.05;
  }

  cards.forEach(card => {
    card.style.opacity = "0";
    card.style.zIndex = "0";
  });

  function getIndex(i) {
    return (i + total) % total;
  }

  const center = getIndex(current);
  const left1 = getIndex(current - 1);
  const left2 = getIndex(current - 2);
  const right1 = getIndex(current + 1);
  const right2 = getIndex(current + 2);

  cards[center].style.transform =
    `translate(-50%, -50%) translateX(0px) scale(${scaleCenter})`;
  cards[center].style.opacity = "1";
  cards[center].style.zIndex = "5";

  cards[left1].style.transform =
    `translate(-50%, -50%) translateX(-${offset1}px) scale(0.9) rotate(-6deg)`;
  cards[left1].style.opacity = "0.8";
  cards[left1].style.zIndex = "4";

  cards[left2].style.transform =
    `translate(-50%, -50%) translateX(-${offset2}px) scale(0.8) rotate(-10deg)`;
  cards[left2].style.opacity = "0.5";
  cards[left2].style.zIndex = "3";

  cards[right1].style.transform =
    `translate(-50%, -50%) translateX(${offset1}px) scale(0.9) rotate(6deg)`;
  cards[right1].style.opacity = "0.8";
  cards[right1].style.zIndex = "4";

  cards[right2].style.transform =
    `translate(-50%, -50%) translateX(${offset2}px) scale(0.8) rotate(10deg)`;
  cards[right2].style.opacity = "0.5";
  cards[right2].style.zIndex = "3";
}

if (nextBtn) {
  nextBtn.addEventListener("click", () => {
    current++;
    updateCarousel();
  });
}

if (prevBtn) {
  prevBtn.addEventListener("click", () => {
    current--;
    updateCarousel();
  });
}

window.addEventListener("resize", updateCarousel);
updateCarousel();


// ----------------------- ORDER MODAL & WHATSAPP -----------------------
const orderBtns = document.querySelectorAll(".order-btn");
const orderModal = document.getElementById("order-form-modal");
const orderCloseBtn = orderModal ? orderModal.querySelector(".close-btn") : null;
const productInput = document.getElementById("product-name");
const productImage = document.getElementById("product-image");
const productPrice = document.getElementById("product-price");
const orderForm = document.getElementById("order-form");

let currentOrderRawPrice = "";

function openOrderModal(productName, price, productImageSrc) {
  if (!orderModal) return;

  currentOrderRawPrice = price || "";
  if (productInput) productInput.value = productName || "";
  if (productImage) productImage.src = productImageSrc || "";
  if (productPrice) productPrice.innerText = `Price: ${currentOrderRawPrice}`;

  orderModal.style.display = "flex";
}

function closeOrderModal() {
  if (!orderModal) return;
  orderModal.style.display = "none";
}

orderBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const productCard = btn.closest(".product-card");
    if (!productCard) return;

    const productName = productCard.querySelector("h3")?.innerText || "";
    const price = productCard.querySelector(".price")?.innerText || "";
    const imgSrc = productCard.querySelector("img")?.src || "";

    openOrderModal(productName, price, imgSrc);
  });
});

if (orderCloseBtn) {
  orderCloseBtn.addEventListener("click", closeOrderModal);
}

if (orderForm) {
  orderForm.addEventListener("submit", e => {
    e.preventDefault();

    const name = orderForm.elements["name"]?.value.trim() || "";
    const phone = orderForm.elements["phone"]?.value.trim() || "";
    const address = orderForm.elements["address"]?.value.trim() || "";
    const product = productInput ? productInput.value : "";
    const price = currentOrderRawPrice || (productPrice ? productPrice.innerText.replace(/^Price:\s*/i, "") : "");

    const whatsappMessage =
      `Hello Ramyatva Creations! ✨%0A` +
      `I would like to place an order.%0A%0A` +
      `🛒 *Product Details:*%0A` +
      `• Name: ${encodeURIComponent(product)}%0A` +
      `• Price: ${encodeURIComponent(price)}%0A%0A` +
      `📍 *Delivery Details:*%0A` +
      `• Name: ${encodeURIComponent(name)}%0A` +
      `• Phone: ${encodeURIComponent(phone)}%0A` +
      `• Address: ${encodeURIComponent(address)}%0A%0A` +
      `Please confirm my order. Thank you! 🙏`;

    const whatsappNumber = "917060650838";
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
    window.open(whatsappUrl, "_blank");

    closeOrderModal();
    orderForm.reset();
    currentOrderRawPrice = "";
  });
}


// ----------------------- NAVBAR SMOOTH SCROLL & ACTIVE LINKS -----------------------
const navLinks = document.querySelectorAll(".navbar a");

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    const targetSection = document.getElementById(href.slice(1));
    if (!targetSection) return;

    e.preventDefault();
    targetSection.scrollIntoView({ behavior: "smooth" });
  });
});

window.addEventListener("scroll", () => {
  const scrollPos = window.scrollY + window.innerHeight / 2;

  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    const section = document.querySelector(href);
    if (!section) return;

    if (
      section.offsetTop <= scrollPos &&
      section.offsetTop + section.offsetHeight > scrollPos
    ) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
});


// ----------------------- PRODUCT CARD SLIDER & LIGHTBOX -----------------------
function moveSlider(button, direction) {
  const slider = button.parentElement;
  if (!slider) return;

  const track = slider.querySelector(".slider-track");
  if (!track) return;

  const images = track.querySelectorAll("img");
  if (!images.length) return;

  const imgWidth = slider.clientWidth;
  let currentIndex = parseInt(track.getAttribute("data-index"), 10) || 0;

  currentIndex += direction;
  if (currentIndex >= images.length) {
    currentIndex = 0;
  } else if (currentIndex < 0) {
    currentIndex = images.length - 1;
  }

  track.setAttribute("data-index", String(currentIndex));
  track.style.transform = `translateX(-${currentIndex * imgWidth}px)`;
}

function openZoomModal(element) {
  const modal = document.getElementById("image-lightbox-modal") || document.getElementById("zoom-modal");
  const zoomedImg = document.getElementById("lightbox-img") || document.getElementById("zoomed-image");
  if (!modal || !zoomedImg) return;

  zoomedImg.src = element.src;
  modal.style.display = "flex";
}

function closeZoomModal() {
  const modal = document.getElementById("image-lightbox-modal") || document.getElementById("zoom-modal");
  if (!modal) return;
  modal.style.display = "none";
}

function closeLightbox() {
  closeZoomModal();
}


// ----------------------- IMAGE PREVIEW HELPER -----------------------
function previewImage(event) {
  const file = event.target.files?.[0];
  const imagePreview = document.getElementById("image-preview");
  if (!file || !imagePreview) return;

  const reader = new FileReader();
  reader.onload = function () {
    imagePreview.src = reader.result;
    imagePreview.style.display = "block";
  };
  reader.readAsDataURL(file);
}


// ----------------------- CUSTOMER REVIEWS (POSTGRESQL / API) -----------------------
const API_BASE = "http://localhost:3000";
const LIKED_KEY = "ramiva_liked_reviews_v1";
let customerReviews = [];
let likedReviewIds = new Set();

try {
  const savedLikes = JSON.parse(localStorage.getItem(LIKED_KEY));
  if (Array.isArray(savedLikes)) likedReviewIds = new Set(savedLikes);
} catch { }

function saveLikedReviews() {
  try {
    localStorage.setItem(LIKED_KEY, JSON.stringify([...likedReviewIds]));
  } catch { }
}

async function fetchReviewsFromApi(limit = 0) {
  const url = limit > 0
    ? `${API_BASE}/api/reviews?limit=${limit}`
    : `${API_BASE}/api/reviews`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch reviews");
  return res.json();
}

async function loadReviews() {
  try {
    customerReviews = await fetchReviewsFromApi(0);
  } catch (err) {
    console.error("Reviews load error:", err);
    customerReviews = [];
  }
  renderCustomerReviews();
}

function openReviewsModal() {
  loadReviews();
  const modal = document.getElementById("reviews-modal");
  if (modal) modal.style.display = "flex";
}

function closeReviewsModal() {
  const modal = document.getElementById("reviews-modal");
  if (modal) modal.style.display = "none";
}

function openReviewFormModal() {
  const modal = document.getElementById("review-form-modal");
  if (modal) modal.style.display = "flex";
}

function closeReviewFormModal() {
  const modal = document.getElementById("review-form-modal");
  if (modal) modal.style.display = "none";
}

function buildReviewCard(r) {
  const safeRating = Math.min(5, Math.max(0, Number(r.rating) || 0));
  const isLiked = likedReviewIds.has(r.id);

  const card = document.createElement("div");
  card.className = "review-card";
  card.dataset.id = String(r.id);

  const text = document.createElement("p");
  text.className = "review-text";
  text.textContent = r.review_text || r.text || "";

  const rating = document.createElement("div");
  rating.className = "review-rating";
  rating.innerHTML = "&#9733;".repeat(safeRating) + "&#9734;".repeat(5 - safeRating);

  const name = document.createElement("p");
  name.className = "customer-name";
  name.textContent = r.name || "Anonymous";

  if (r.media_path) {
    const mediaUrl = `${API_BASE}${r.media_path}`;
    if (r.media_type === "video") {
      const video = document.createElement("video");
      video.src = mediaUrl;
      video.controls = true;
      video.className = "review-media";
      card.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = mediaUrl;
      img.alt = "Customer review media";
      img.className = "review-media";
      card.appendChild(img);
    }
  }

  const upvotes = document.createElement("p");
  upvotes.className = "upvotes";
  upvotes.textContent = `Upvotes: ${(Number(r.upvotes) || 0) + (isLiked ? 1 : 0)}`;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `like-btn${isLiked ? " liked" : ""}`;
  btn.textContent = isLiked ? "Liked ❤️" : "Like";

  card.append(text, rating, name, upvotes, btn);
  return card;
}

function renderCustomerReviews() {
  const list = document.getElementById("review-list");
  const modalBox = document.querySelector("#reviews-modal .modal-reviews");

  if (list) {
    if (!customerReviews.length) {
      list.innerHTML = `<p class="empty-reviews">No reviews yet. Be the first to submit one.</p>`;
    } else {
      list.replaceChildren(...customerReviews.slice(0, 4).map(buildReviewCard));
    }
  }

  if (modalBox) {
    if (!customerReviews.length) {
      modalBox.innerHTML = `<p class="empty-reviews">No reviews submitted yet.</p>`;
    } else {
      modalBox.replaceChildren(...customerReviews.map(buildReviewCard));
    }
  }
}

function handleReviewLike(e) {
  const btn = e.target.closest(".like-btn");
  if (!btn) return;

  const id = Number(btn.closest(".review-card")?.dataset.id);
  if (!id) return;

  if (likedReviewIds.has(id)) {
    likedReviewIds.delete(id);
  } else {
    likedReviewIds.add(id);
  }
  saveLikedReviews();
  renderCustomerReviews();
}

document.addEventListener("DOMContentLoaded", () => {
  loadReviews();

  const reviewForm = document.getElementById("review-form");
  if (reviewForm) {
    reviewForm.addEventListener("submit", async e => {
      e.preventDefault();

      const reviewText = document.getElementById("review-text")?.value.trim() || "";
      const name = document.getElementById("review-name")?.value.trim() || "";
      const rating = Number(document.getElementById("review-rating")?.value || 0);
      const imageFile = document.getElementById("review-image")?.files?.[0];
      const videoFile = document.getElementById("review-video")?.files?.[0];

      if (!reviewText || !name || !rating) return;

      const formData = new FormData();
      formData.append("name", name);
      formData.append("rating", String(rating));
      formData.append("review_text", reviewText);

      const mediaFile = videoFile || imageFile;
      if (mediaFile) {
        formData.append("media", mediaFile);
      }

      try {
        const res = await fetch(`${API_BASE}/api/reviews`, {
          method: "POST",
          body: formData
        });

        if (!res.ok) throw new Error("Failed to submit review");

        reviewForm.reset();
        closeReviewFormModal();
        alert("Thank you! Your review has been submitted.");
        await loadReviews();
      } catch (err) {
        console.error("Review submit error:", err);
        alert("Review submit nahi ho paya. Check karo ki backend chal raha hai.");
      }
    });
  }

  document.getElementById("review-list")?.addEventListener("click", handleReviewLike);
  document.querySelector("#reviews-modal .modal-reviews")?.addEventListener("click", handleReviewLike);
});

window.addEventListener("click", e => {
  if (e.target === orderModal) closeOrderModal();
  if (e.target?.id === "reviews-modal") closeReviewsModal();
  if (e.target?.id === "review-form-modal") closeReviewFormModal();
  if (e.target?.id === "image-lightbox-modal" || e.target?.id === "zoom-modal") closeZoomModal();
});