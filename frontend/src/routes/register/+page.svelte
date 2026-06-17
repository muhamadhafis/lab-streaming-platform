<script lang="ts">
    import { goto } from '$app/navigation';
    import { PUBLIC_API_URL, PUBLIC_API_BASE } from '$env/static/public';
    
    let name = $state('');
    let email = $state('');
    let password = $state('');
    let error = $state('');
    let loading = $state(false);

    async function handleRegister() {
        loading = true;
        error = '';
        try {
            const res = await fetch(`${PUBLIC_API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
                credentials: 'include'
            });
            const data = await res.json();
            
            if (res.ok) {
                goto('/');
            } else {
                error = data.error || 'Registration failed';
            }
        } catch (e) {
            error = 'Network error occurred';
        } finally {
            loading = false;
        }
    }
</script>

<svelte:head>
    <title>Register - LearnLMS</title>
</svelte:head>

<div class="auth-container">
    <div class="auth-card">
        <h1 class="auth-title">Create an Account</h1>
        <p class="auth-subtitle">Start your learning journey today</p>
        
        {#if error}
            <div style="color: #ef4444; margin-bottom: 1rem; font-size: 0.9rem;">{error}</div>
        {/if}

        <form onsubmit={handleRegister}>
            <div class="form-group">
                <label for="name" class="form-label">Full Name</label>
                <input id="name" type="text" class="form-input" bind:value={name} required />
            </div>

            <div class="form-group">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" class="form-input" bind:value={email} required />
            </div>
            
            <div class="form-group">
                <label for="password" class="form-label">Password</label>
                <input id="password" type="password" class="form-input" bind:value={password} required minlength="6" />
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
            </button>
        </form>
        
        <p style="text-align: center; margin-top: 2rem; font-size: 0.9rem; color: var(--muted-steel);">
            Already have an account? <a href="/login" class="link">Sign in</a>
        </p>
    </div>
</div>
