package com.visioncameraimagelabeler

import android.media.Image
import android.util.Log
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabel
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import com.mrousavy.camera.frameprocessors.Frame
import com.mrousavy.camera.frameprocessors.FrameProcessorPlugin

private const val TAG = "ImageLabeler"

class VisionCameraImageLabelerPlugin() : FrameProcessorPlugin() {
    private val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)

    init {
        Log.e(TAG, "!!! ImageLabeler Plugin INITIALIZED !!!")
    }

    override fun callback(frame: Frame, params: Map<String, Any>?): Any? {
        Log.e(TAG, "!!! CALLBACK CALLED !!! Frame: ${frame.width}x${frame.height}")

        val mediaImage: Image? = frame.image
        if (mediaImage == null) {
            Log.e(TAG, "!!! mediaImage is NULL !!!")
            return emptyList<Map<String, Any>>()
        }

        // TODO fix 0 param for proper orientation
        val image = InputImage.fromMediaImage(mediaImage, 0)
        val task = labeler.process(image)

        try {
            val labels: List<ImageLabel> = Tasks.await(task)
            Log.e(TAG, "!!! Found ${labels.size} labels !!!")

            val result = mutableListOf<Map<String, Any>>()
            for (label in labels) {
                Log.e(TAG, "Label: ${label.text} (${label.confidence})")
                result.add(mapOf(
                    "label" to label.text,
                    "confidence" to label.confidence.toDouble()
                ))
            }
            return result
        } catch (e: Exception) {
            Log.e(TAG, "Error processing image", e)
        }

        return emptyList<Map<String, Any>>()
    }
}
