<template>
  <div class="admin-layout">
    <div class="sidebar">
      <nav>
        <h3>Admin Navigation</h3>
        <ul>
          <li><router-link to="/admin/dashboard">Dashboard</router-link></li>
          <li><router-link to="/admin/users">Users</router-link></li>
          <li><router-link to="/admin/offers/validation">Offers</router-link></li>
        </ul>
      </nav>
    </div>
    <div class="main-content">
      <header class="admin-header">
        <h2>Admin Panel</h2>
      </header>
      <main>
        <slot />
      </main>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminLayout'
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  background: #2c3e50;
  color: white;
  padding: 20px;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.admin-header {
  background: #34495e;
  color: white;
  padding: 15px 20px;
}

main {
  flex: 1;
  padding: 20px;
  background: #ecf0f1;
}
</style>
