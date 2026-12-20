package com.otokokpit.bridge

import android.content.Context
import android.content.SharedPreferences
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlin.math.sqrt

class DrivingCoach(
    private val context: Context,
    private val prefs: SharedPreferences,
    private val getSpeed: () -> Int,
    private val onSpeak: (String) -> Unit
) : SensorEventListener {

    private var sm: SensorManager? = null
    private var running = false
    private var lastCommentMs = 0L
    private var prevSpeed = 0
    private var prevSpeedMs = 0L
    private var driveStartMs = System.currentTimeMillis()
    private var lastBreakWarnMs = 0L

    fun start() {
        if (running) return
        try {
            val mgr = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
            sm = mgr
            mgr.getDefaultSensor(Sensor.TYPE_LINEAR_ACCELERATION)?.let {
                mgr.registerListener(this, it, SensorManager.SENSOR_DELAY_NORMAL)
            }
            running = true
            driveStartMs = System.currentTimeMillis()
        } catch (_: Exception) {}
    }

    fun stop() {
        if (!running) return
        try { sm?.unregisterListener(this) } catch (_: Exception) {}
        running = false
    }

    fun onSpeedTick(curSpeed: Int) {
        val now = System.currentTimeMillis()
        if (prefs.getBoolean("long_drive_warn", false) && curSpeed > 15) {
            if (now - driveStartMs > 2L * 60L * 60L * 1000L && now - lastBreakWarnMs > 30L * 60L * 1000L) {
                lastBreakWarnMs = now
                DiagLogger.log("SÜRÜŞ", "2 saatlik mola hatırlatması")
                onSpeak("İki saattir yoldasınız kaptan, kısa bir mola iyi gelebilir.")
            }
        } else if (curSpeed == 0 && prevSpeed == 0 && now - prevSpeedMs > 15L * 60L * 1000L) {
            driveStartMs = now
        }

        if (!isEnabled() || curSpeed < 15) {
            prevSpeed = curSpeed
            prevSpeedMs = now
            return
        }

        if (prevSpeedMs > 0 && now - prevSpeedMs in 500..2500 && now - lastCommentMs > 45_000L) {
            val diff = curSpeed - prevSpeed
            if (diff <= -20) {
                lastCommentMs = now
                DiagLogger.log("SÜRÜŞ", "Sert fren algılandı ($prevSpeed -> $curSpeed)")
                onSpeak("Aman kaptan, frene biraz daha yumuşak dokunalım.")
            } else if (diff >= 22) {
                lastCommentMs = now
                DiagLogger.log("SÜRÜŞ", "Sert kalkış algılandı ($prevSpeed -> $curSpeed)")
                onSpeak("Getz güzel ivmeleniyor ama yakıtı da düşünelim!")
            }
        }
        prevSpeed = curSpeed
        prevSpeedMs = now
    }

    private fun isEnabled(): Boolean {
        val raw = prefs.getString("extra_cfg", "{}") ?: "{}"
        return raw.contains("\"driveStyleVoice\":true")
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event == null || !isEnabled()) return
        if (getSpeed() < 20) return
        val now = System.currentTimeMillis()
        if (now - lastCommentMs < 45_000L) return

        val mag = sqrt(
            event.values[0] * event.values[0] +
                event.values[1] * event.values[1] +
                event.values[2] * event.values[2]
        )
        if (mag > 6.8f) {
            lastCommentMs = now
            DiagLogger.log("SÜRÜŞ", "Keskin viraj / kasis sarsıntısı (${"%.1f".format(mag)})")
            onSpeak("Viraj veya kasis biraz sertti, keyifli ve dikkatli sürüşler.")
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
