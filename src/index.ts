/**
 * Vision Camera Image Labeler
 * ===========================
 *
 * Frame Processor Plugin for general object/image labeling using MLKit.
 */

import { useMemo } from 'react';
import { type Frame, VisionCameraProxy } from 'react-native-vision-camera';

// ============================================================================
// TYPES
// ============================================================================

export interface ImageLabel {
  /** A label describing the image, in english */
  label: string;
  /** A floating point number from 0 to 1, describing the confidence */
  confidence: number;
}

type ImageLabelerPlugin = {
  /**
   * Generates labels for an image
   * @param frame Frame to generate labels
   */
  labelImage: (frame: Frame) => ImageLabel[];
};

// ============================================================================
// PLUGIN INITIALIZATION
// ============================================================================

function createImageLabelerPlugin(): ImageLabelerPlugin {
  let plugin: ReturnType<typeof VisionCameraProxy.initFrameProcessorPlugin> | null = null;

  console.log('[ImageLabeler] Initializing plugin...');

  try {
    plugin = VisionCameraProxy.initFrameProcessorPlugin('imageLabeler', {});
    console.log('[ImageLabeler] Plugin result:', plugin ? 'SUCCESS' : 'NULL');
  } catch (e) {
    console.error('[ImageLabeler] Failed to initialize plugin:', e);
  }

  if (!plugin) {
    console.warn('[ImageLabeler] Using FALLBACK (no native plugin found)');
    return {
      labelImage: (_frame: Frame): ImageLabel[] => {
        'worklet';
        return [];
      },
    };
  }

  console.log('[ImageLabeler] Native plugin loaded successfully!');
  return {
    labelImage: (frame: Frame): ImageLabel[] => {
      'worklet';
      // @ts-ignore - native plugin call
      const result = plugin.call(frame);
      return (result as ImageLabel[]) || [];
    },
  };
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook to use the Image Labeler in a Frame Processor
 *
 * @example
 * ```tsx
 * const { labelImage } = useImageLabeler()
 *
 * const frameProcessor = useFrameProcessor((frame) => {
 *   'worklet'
 *   const labels = labelImage(frame)
 *   if (labels.length > 0) {
 *     console.log('Detected:', labels[0].label)
 *   }
 * }, [])
 * ```
 */
export function useImageLabeler(): ImageLabelerPlugin {
  return useMemo(() => createImageLabelerPlugin(), []);
}

export default useImageLabeler;
