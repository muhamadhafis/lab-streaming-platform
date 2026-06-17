import { spawn } from 'child_process';
import { mkdir } from 'fs/promises';
import { db } from '../db';
import { videoTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import path from 'path';

export const processVideoToHLS = async (videoId: string, inputPath: string) => {
    const outputDir = path.join(process.cwd(), 'storage', 'hls', videoId);
    await mkdir(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, 'playlist.m3u8');

    // Basic HLS FFmpeg command
    const ffmpegCmd = spawn('ffmpeg', [
        '-i', inputPath,
        '-profile:v', 'baseline', // baseline profile (compatible)
        '-level', '3.0',
        '-s', '854x480',          // scale to 480p for example
        '-start_number', '0',
        '-hls_time', '10',        // 10 second segments
        '-hls_list_size', '0',    // keep all segments
        '-f', 'hls',
        outputPath
    ]);

    ffmpegCmd.stdout.on('data', (data) => console.log(`ffmpeg stdout: ${data}`));
    ffmpegCmd.stderr.on('data', (data) => console.log(`ffmpeg stderr: ${data}`));

    ffmpegCmd.on('close', async (code) => {
        if (code === 0) {
            console.log(`Video ${videoId} processed successfully.`);
            await db.update(videoTable)
                .set({ status: 'ready', hlsUrl: `/storage/hls/${videoId}/playlist.m3u8` })
                .where(eq(videoTable.id, videoId));
        } else {
            console.error(`ffmpeg process exited with code ${code}`);
            await db.update(videoTable)
                .set({ status: 'failed' })
                .where(eq(videoTable.id, videoId));
        }
    });
};
