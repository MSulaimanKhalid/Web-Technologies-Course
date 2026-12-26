const decreaseButton = document.getElementById("decreaseButton");
const increaseButton = document.getElementById("increaseButton");
const quantity = document.getElementById("quantity");

let count = 1;

// Increase quantity
increaseButton.addEventListener("click", function () {
  count++;
  quantity.textContent = count;
});

// Decrease quantity
decreaseButton.addEventListener("click", function () {
  if (count > 1) {
    count--;
    quantity.textContent = count;
  }
});
