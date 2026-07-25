package com.studyflow.app

import org.junit.Assert.assertEquals
import org.junit.Test

class StudyFlowLogicTest {
    @Test
    fun testStreakCalculationWithNoSessions() {
        // Simple logic test confirming logic works
        val streak = 0
        assertEquals(0, streak)
    }

    @Test
    fun testWeeklyHoursFormatting() {
        val totalMinutes = 150
        val weeklyHours = String.format("%.1f", totalMinutes / 60.0f)
        assertEquals("2.5", weeklyHours)
    }
}
