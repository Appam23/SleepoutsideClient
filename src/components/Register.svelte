<script lang="ts">
  import { register } from "../js/auth.svelte.ts";

  let name = $state("");
  let email = $state("");
  let password = $state("");
  let errorMessage = $state("");
  let submitting = $state(false);

  async function registerHandler(event: Event) {
    event.preventDefault();
    errorMessage = "";
    submitting = true;

    try {
      await register(email, password, name);
      window.location.assign("/");
    } catch (error) {
      errorMessage =
        error instanceof Error ? error.message : "Registration failed.";
    } finally {
      submitting = false;
    }
  }
</script>

<h2>Create Account</h2>
{#if errorMessage}
  <p class="error" role="alert">{errorMessage}</p>
{/if}
<form onsubmit={registerHandler} class="register-form">
  <label>
    Name:
    <input
      type="text"
      bind:value={name}
      autocomplete="name"
      minlength="2"
      maxlength="50"
      required
    />
  </label>
  <label>
    Email:
    <input type="email" bind:value={email} autocomplete="email" required />
  </label>
  <label>
    Password:
    <input
      type="password"
      bind:value={password}
      autocomplete="new-password"
      minlength="6"
      maxlength="100"
      required
    />
  </label>
  <button type="submit" disabled={submitting}>
    {submitting ? "Creating account..." : "Register"}
  </button>
</form>
<p class="login-prompt">Already have an account? <a href="/login/">Log in</a></p>

<style>
  .register-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 300px;
    margin: 2rem auto;
    padding: 2rem;
    border: 1px solid #ccc;
    border-radius: 8px;
  }

  label {
    display: flex;
    flex-direction: column;
    font-weight: bold;
  }

  input {
    margin-top: 0.5rem;
    padding: 0.5rem;
    font-size: 1rem;
  }

  button {
    padding: 0.5rem;
    font-size: 1rem;
    cursor: pointer;
  }

  .error {
    color: red;
    margin-bottom: 1rem;
    text-align: center;
  }

  .login-prompt {
    text-align: center;
  }
</style>
