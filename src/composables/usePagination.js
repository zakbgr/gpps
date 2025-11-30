 
import { ref, computed, watch } from 'vue'

export function usePagination(initialOptions = {}) {
  const {
    page: initialPage = 1,
    pageSize: initialPageSize = 20,
    total: initialTotal = 0,
    pageSizes = [10, 20, 50, 100]
  } = initialOptions

  // State
  const currentPage = ref(initialPage)
  const pageSize = ref(initialPageSize)
  const total = ref(initialTotal)
  const loading = ref(false)

  // Computed
  const totalPages = computed(() => {
    return Math.ceil(total.value / pageSize.value)
  })

  const hasPrevious = computed(() => currentPage.value > 1)
  const hasNext = computed(() => currentPage.value < totalPages.value)
  const rangeStart = computed(() => {
    return ((currentPage.value - 1) * pageSize.value) + 1
  })
  const rangeEnd = computed(() => {
    const end = currentPage.value * pageSize.value
    return end > total.value ? total.value : end
  })

  // Methods
  const nextPage = () => {
    if (hasNext.value) {
      currentPage.value++
    }
  }

  const previousPage = () => {
    if (hasPrevious.value) {
      currentPage.value--
    }
  }

  const goToPage = (page) => {
    const pageNumber = parseInt(page)
    if (pageNumber >= 1 && pageNumber <= totalPages.value) {
      currentPage.value = pageNumber
    }
  }

  const setPageSize = (size) => {
    pageSize.value = parseInt(size)
    currentPage.value = 1 // Reset to first page when changing page size
  }

  const setTotal = (newTotal) => {
    total.value = parseInt(newTotal)
    
    // Adjust current page if it's beyond the new total
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value || 1
    }
  }

  const reset = (options = {}) => {
    currentPage.value = options.page || initialPage
    pageSize.value = options.pageSize || initialPageSize
    total.value = options.total || initialTotal
    loading.value = false
  }

  const getPaginationParams = () => {
    return {
      page: currentPage.value,
      page_size: pageSize.value
    }
  }

  // Watch for page changes to trigger loading state
  watch([currentPage, pageSize], () => {
    loading.value = true
  })

  return {
    // State
    currentPage,
    pageSize,
    total,
    loading,

    // Computed
    totalPages,
    hasPrevious,
    hasNext,
    rangeStart,
    rangeEnd,
    pageSizes,

    // Methods
    nextPage,
    previousPage,
    goToPage,
    setPageSize,
    setTotal,
    reset,
    getPaginationParams
  }
}