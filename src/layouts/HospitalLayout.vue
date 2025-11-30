<template>
  <div class="hospital-layout">
    <header class="hospital-header">
      <h2>Hospital Management</h2>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>

<script>
export default {
  name: 'HospitalLayout'
}
</script>

<style scoped>
.hospital-layout {
  min-height: 100vh;
}

.hospital-header {
  background: #e74c3c;
  color: white;
  padding: 15px 20px;
}

main {
  padding: 20px;
}
</style>
