package com.kodjodevf.mangayomi

import android.content.Context
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import android.net.Uri
import java.io.File
import java.nio.ByteBuffer

internal object SentenceAudioCapture {
    private const val maxClipUs = 30_000_000L
    private const val maxClipBytes = 4 * 1024 * 1024

    fun extract(
        context: Context,
        source: String,
        headers: Map<String, String>,
        startUs: Long,
        endUs: Long,
        requestedTrack: Int?,
    ): ByteArray {
        require(startUs >= 0 && endUs > startUs && endUs - startUs <= maxClipUs) {
            "Invalid sentence timing."
        }
        val extractor = MediaExtractor()
        try {
            val uri = Uri.parse(source)
            when (uri.scheme) {
                "http", "https" -> extractor.setDataSource(source, headers)
                "content" -> extractor.setDataSource(context, uri, headers)
                "file" -> extractor.setDataSource(requireNotNull(uri.path))
                null -> extractor.setDataSource(source)
                else -> throw IllegalArgumentException("This video source cannot be used for sentence audio.")
            }
            val audioTracks = (0 until extractor.trackCount).filter {
                extractor.getTrackFormat(it).getString(MediaFormat.KEY_MIME)
                    ?.startsWith("audio/") == true
            }
            val track = if (requestedTrack == null) {
                audioTracks.firstOrNull()
            } else {
                audioTracks.firstOrNull { it == requestedTrack } ?: audioTracks.singleOrNull()
            } ?: throw IllegalArgumentException("Could not identify the video's selected audio track.")
            val format = extractor.getTrackFormat(track)
            require(format.getString(MediaFormat.KEY_MIME) == MediaFormat.MIMETYPE_AUDIO_AAC) {
                "Sentence audio on Android requires an AAC track."
            }
            extractor.selectTrack(track)
            extractor.seekTo(startUs, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
            val file = File.createTempFile("mangatan-sentence-", ".m4a", context.cacheDir)
            try {
                writeClip(extractor, format, file, startUs, endUs)
                return file.readBytes()
            } finally {
                file.delete()
            }
        } finally {
            extractor.release()
        }
    }

    private fun writeClip(
        extractor: MediaExtractor,
        format: MediaFormat,
        file: File,
        startUs: Long,
        endUs: Long,
    ) {
        val muxer = MediaMuxer(file.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        try {
            val track = muxer.addTrack(format)
            muxer.start()
            val buffer = ByteBuffer.allocateDirect(256 * 1024)
            val info = MediaCodec.BufferInfo()
            var firstSampleUs = -1L
            var totalBytes = 0
            while (true) {
                val sampleUs = extractor.sampleTime
                if (sampleUs < 0 || sampleUs >= endUs) break
                if (sampleUs >= startUs) {
                    require((extractor.sampleFlags and MediaExtractor.SAMPLE_FLAG_ENCRYPTED) == 0) {
                        "Encrypted audio cannot be exported."
                    }
                    buffer.clear()
                    val size = extractor.readSampleData(buffer, 0)
                    if (size <= 0) break
                    totalBytes += size
                    require(totalBytes <= maxClipBytes) { "The sentence audio clip is too large." }
                    if (firstSampleUs < 0) firstSampleUs = sampleUs
                    buffer.position(0)
                    buffer.limit(size)
                    info.set(0, size, sampleUs - firstSampleUs, MediaCodec.BUFFER_FLAG_KEY_FRAME)
                    muxer.writeSampleData(track, buffer, info)
                }
                if (!extractor.advance()) break
            }
            require(totalBytes > 0) { "This scene has no extractable audio." }
            muxer.stop()
        } finally {
            muxer.release()
        }
    }
}
