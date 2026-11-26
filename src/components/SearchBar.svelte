<form class="navbar-search" action="/product-list/" method="get" role="search">
  <label class="sr-only" for="navbar-product-search">Search products</label>
  <input
    id="navbar-product-search"
    type="search"
    name="q"
    placeholder="Search products"
    autocomplete="off"
    required
  />
  <button type="submit">Search</button>
</form>

<style>
  .navbar-search {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  input {
    width: clamp(8rem, 18vw, 14rem);
    min-width: 0;
    height: 36px;
    padding: 0.4rem 0.6rem;
    border: 1px solid #ccc;
    border-radius: 4px;
  }

  button {
    width: auto;
    height: 36px;
    margin: 0;
    padding: 0 0.7rem;
    border: 0;
    border-radius: 4px;
    background-color: var(--secondary-color);
    color: white;
    cursor: pointer;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (max-width: 600px) {
    .navbar-search {
      flex: 1;
      min-width: 0;
    }

    input {
      flex: 1;
      width: auto;
    }
  }
</style>
