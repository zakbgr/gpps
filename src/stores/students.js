// src/stores/students.js
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { studentsAPI } from '@/utils/api/services'

export const useStudentsStore = defineStore('students', () => {
  const students = ref([])
  const currentStudent = ref(null)
  const loading = ref(false)

  const fetchStudents = async (params = {}) => {
    loading.value = true
    try {
      const response = await studentsAPI.getStudents(params)
      students.value = response.data.results || response.data
      return students.value
    } catch (error) {
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchStudent = async (id) => {
    loading.value = true
    try {
      const response = await studentsAPI.getStudent(id)
      currentStudent.value = response.data
      return currentStudent.value
    } catch (error) {
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateStudent = async (id, data) => {
    try {
      const response = await studentsAPI.updateStudent(id, data)
      if (currentStudent.value && currentStudent.value.id === id) {
        currentStudent.value = { ...currentStudent.value, ...response.data }
      }
      return response.data
    } catch (error) {
      throw error
    }
  }

  return {
    students,
    currentStudent,
    loading,
    fetchStudents,
    fetchStudent,
    updateStudent,
  }
})
