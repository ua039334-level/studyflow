package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewModelScope
import com.studyflow.app.viewmodel.MainViewModel
import kotlinx.coroutines.launch

data class LocalChatMessage(
    val role: String, // "user" | "model"
    val content: String,
    val timestamp: String
)

@Composable
fun AITutorScreen(viewModel: MainViewModel) {
    val uploadedPdfs by viewModel.uploadedPdfs.collectAsState()
    val activePdfId by viewModel.activePdfId.collectAsState()

    var messages = remember {
        mutableStateListOf(
            LocalChatMessage(
                role = "model",
                content = "Hello! I am your StudyFlow AI Tutor. Ask me any question, ask for concept explanations, or select an uploaded PDF document so I can answer questions directly from your study notes!",
                timestamp = "08:00 AM"
            )
        )
    }

    var textInput by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }

    val activePdf = uploadedPdfs.find { it.id == activePdfId }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp)
    ) {
        // Top info header
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("AI Tutor & Note Assistant", fontSize = 18.sp, color = Color.White, fontWeight = FontWeight.Bold)
                Text("Powered by Gemini AI • Real-time explanations", fontSize = 11.sp, color = Color.Gray)

                if (activePdf != null) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Active Notes: ${activePdf.fileName} (${activePdf.pageCount} Pages)",
                        color = Color(0xFF38BDF8),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Chats container
        LazyColumn(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .background(Color(0xFF0F172A), RoundedCornerShape(16.dp))
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(messages) { msg ->
                val isUser = msg.role == "user"
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = if (isUser) Arrangement.End else Arrangement.Start
                ) {
                    Card(
                        shape = RoundedCornerShape(
                            topStart = 12.dp,
                            topEnd = 12.dp,
                            bottomStart = if (isUser) 12.dp else 0.dp,
                            bottomEnd = if (isUser) 0.dp else 12.dp
                        ),
                        colors = CardDefaults.cardColors(
                            containerColor = if (isUser) Color(0xFF0369A1) else Color(0xFF1E293B)
                        ),
                        modifier = Modifier.widthIn(max = 280.dp)
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text(msg.content, color = Color.White, fontSize = 13.sp)
                            Text(
                                text = msg.timestamp,
                                fontSize = 9.sp,
                                color = Color.LightGray,
                                modifier = Modifier.align(Alignment.End).padding(top = 4.dp)
                            )
                        }
                    }
                }
            }

            if (isLoading) {
                item {
                    Text("StudyFlow AI Tutor is thinking...", fontSize = 11.sp, color = Color.LightGray)
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Quick Tools Buttons
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            listOf("🃏 Flashcards", "📝 Quiz", "💡 Analogy").forEach { label ->
                Button(
                    onClick = {
                        textInput = when (label) {
                            "🃏 Flashcards" -> "Generate 5 concept Q&A Flashcards for me"
                            "📝 Quiz" -> "Generate a multiple-choice practice quiz with explanation"
                            else -> "Explain this complex concept with simple real-world analogy"
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier.height(32.dp)
                ) {
                    Text(label, fontSize = 11.sp, color = Color.LightGray)
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Chat Input Box
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            TextField(
                value = textInput,
                onValueChange = { textInput = it },
                placeholder = { Text("Ask study topic...") },
                modifier = Modifier.weight(1f),
                colors = TextFieldDefaults.colors(
                    focusedContainerColor = Color(0xFF1E293B),
                    unfocusedContainerColor = Color(0xFF1E293B)
                ),
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.width(8.dp))

            IconButton(
                onClick = {
                    if (textInput.isNotBlank()) {
                        messages.add(LocalChatMessage("user", textInput, "Just Now"))
                        val prompt = textInput
                        textInput = ""
                        isLoading = true

                        // Simulate AI explanation reply
                        viewModel.viewModelScope.launch {
                            kotlinx.coroutines.delay(1200)
                            isLoading = false
                            val answer = when {
                                prompt.contains("quiz", ignoreCase = true) -> "📝 **Practice Quiz**\n1. What is the primary engine of cellular energy?\n   * A) Chloroplast\n   * B) Mitochondria\n   * C) Ribosome\n\n*Explanation: Mitochondria is the powerhouse of the cell, converting glucose into ATP energy.*"
                                prompt.contains("flashcard", ignoreCase = true) -> "🃏 **Study Flashcards**\n* Q: What is Osmosis?\n* A: The movement of solvent molecules through a semipermeable membrane from low to high solute concentration."
                                prompt.contains("analogy", ignoreCase = true) -> "💡 **Analogy Concept**\n*Imagine cell organelles as a busy city. The DNA is the town library containing construction masterplans, ribosomes are construction sites making protein buildings, and Mitochondria is the powerhouse power station!*"
                                else -> "That is an excellent study topic! Let's explain it simply: The key to mastering this is breaking down complex structures into smaller, modular components. Consistent study schedule review will cement this in your memory."
                            }
                            messages.add(LocalChatMessage("model", answer, "Just Now"))
                        }
                    }
                },
                colors = IconButtonDefaults.iconButtonColors(containerColor = Color(0xFF0EA5E9))
            ) {
                Icon(imageVector = Icons.Default.Send, contentDescription = "Send", tint = Color.Black)
            }
        }
    }
}
