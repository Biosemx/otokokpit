package com.otokokpit.bridge

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build

/**
 * Automatically starts BridgeService in the background when:
 * 1) Android Auto connects (ENTER_CAR_MODE), or
 * 2) KRAL Tam Ekran opens (ACTION_KRAL_HOST_OPEN).
 *
 * Automatically notifies BridgeService to stop when:
 * Android Auto disconnects (EXIT_CAR_MODE) or KRAL Tam Ekran closes (ACTION_KRAL_HOST_CLOSE).
 */
class AutoTriggerReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        when (action) {
            "android.app.action.ENTER_CAR_MODE" -> {
                startBridge(context, BridgeService.ACTION_AA_CONNECTED)
            }
            "android.app.action.EXIT_CAR_MODE" -> {
                if (BridgeService.isRunning) {
                    sendToRunningBridge(context, BridgeService.ACTION_AA_DISCONNECTED)
                }
            }
            BridgeService.ACTION_KRAL_HOST_OPEN -> {
                startBridge(context, BridgeService.ACTION_KRAL_HOST_OPEN)
            }
            BridgeService.ACTION_KRAL_HOST_CLOSE -> {
                if (BridgeService.isRunning) {
                    sendToRunningBridge(context, BridgeService.ACTION_KRAL_HOST_CLOSE)
                }
            }
            Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_BOOT_COMPLETED -> {
                if (BridgeService.isCarModeNow(context)) {
                    startBridge(context, BridgeService.ACTION_AA_CONNECTED)
                }
            }
        }
    }

    private fun startBridge(ctx: Context, action: String) {
        try {
            val i = Intent(ctx, BridgeService::class.java).apply { this.action = action }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ctx.startForegroundService(i)
            } else {
                ctx.startService(i)
            }
        } catch (_: Exception) {}
    }

    private fun sendToRunningBridge(ctx: Context, action: String) {
        try {
            val i = Intent(ctx, BridgeService::class.java).apply { this.action = action }
            ctx.startService(i)
        } catch (_: Exception) {}
    }
}
