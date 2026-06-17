<script lang="ts">
    import '../app.css';
    import { page } from '$app/stores';
    import { PUBLIC_API_URL } from '$env/static/public';
    const { children } = $props();
</script>

{#if !['/login', '/register'].includes($page.url.pathname)}
<nav class="navbar">
    <a href="/" class="nav-brand">LearnLMS</a>
    <div class="nav-links">
        <a href="/" class="nav-link">Dashboard</a>
        <a href="/lms/new" class="nav-link">Create Module</a>
        <button class="btn btn-ghost" onclick={() => {
            fetch(`${PUBLIC_API_URL}/auth/logout`, { method: 'POST', credentials: 'include' })
            .then(() => window.location.href = '/login');
        }}>Log out</button>
    </div>
</nav>
{/if}

{@render children()}
