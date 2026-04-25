import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState, useCallback } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, Pressable, Switch } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';

import { LiquidGlassPanel, LiquidPill } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

const EDUCATIONAL_CATEGORIES = [
  { id: 'coding', name: 'Coding', icon: 'code-tags' },
  { id: 'lectures', name: 'Lectures', icon: 'school-outline' },
  { id: 'business', name: 'Business', icon: 'briefcase-outline' },
  { id: 'improvement', name: 'Growth', icon: 'trending-up' },
  { id: 'science', name: 'Science', icon: 'flask-outline' },
];

const MOCK_VIDEOS = [
  { id: '1', videoId: 'AWLObZTCXQQ', title: 'Deep Work: How to focus in a distracted world', channel: 'Productivity Lab', duration: '15:20', views: '1.2M views', type: 'Productive' },
  { id: '2', videoId: '0pThnRneDcg', title: 'React Native Masterclass for Beginners', channel: 'Code Academy', duration: '45:10', views: '450K views', type: 'Productive' },
  { id: '3', videoId: 'p3JLaF_4Tz8', title: 'The Psychology of Digital Addiction', channel: 'Mind Matters', duration: '22:05', views: '890K views', type: 'Productive' },
  { id: '4', videoId: '5pW2NxJrc-s', title: 'Modern Physics: The Quantum World', channel: 'Science Weekly', duration: '32:45', views: '2.1M views', type: 'Productive' },
  { id: '5', videoId: 'V-_O7nl0Ii0', title: '10 Hours of Random Satisfying Clips', channel: 'DopamineTrap', duration: '10:00:00', views: '10M views', type: 'Trap' },
];

export default function DetoxScreen() {
  const { youtubeFilterMode, toggleYoutubeFilter } = useAppState();
  const [search, setSearch] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const togglePlaying = useCallback((id: string) => {
    setPlayingVideoId((prev) => (prev === id ? null : id));
  }, []);

  const filteredVideos = youtubeFilterMode === 'AI-Strict' 
    ? MOCK_VIDEOS.filter(v => v.type === 'Productive')
    : MOCK_VIDEOS;

  return (
    <ScreenShell>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>YouTube Detox</Text>
            <Text style={styles.subtitle}>Intentional consumption only</Text>
          </View>
          <View style={styles.aiModeBox}>
            <Text style={styles.aiModeLabel}>AI FILTER</Text>
            <Switch
              value={youtubeFilterMode === 'AI-Strict'}
              onValueChange={toggleYoutubeFilter}
              trackColor={{ false: '#767577', true: '#00674F' }}
              thumbColor={'#FFFFFF'}
            />
          </View>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <LiquidGlassPanel style={styles.searchBar}>
          <MaterialCommunityIcons color={Colors.light.muted} name="magnify" size={20} />
          <TextInput
            placeholder="Search educational content..."
            placeholderTextColor={Colors.light.muted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </LiquidGlassPanel>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {EDUCATIONAL_CATEGORIES.map((cat) => (
          <Pressable key={cat.id} style={styles.categoryChip}>
            <LiquidGlassPanel style={styles.chipInner}>
              <MaterialCommunityIcons color={Colors.light.text} name={cat.icon as any} size={18} />
              <Text style={styles.chipText}>{cat.name}</Text>
            </LiquidGlassPanel>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.videoList}>
        <LiquidGlassPanel style={styles.aiStatusCard}>
          <View style={styles.aiStatusHeader}>
            <MaterialCommunityIcons color="#00674F" name="robot-outline" size={24} />
            <Text style={styles.aiStatusTitle}>AI Guardian Active</Text>
          </View>
          <Text style={styles.aiStatusDesc}>
            AI has analyzed {MOCK_VIDEOS.length} videos. {MOCK_VIDEOS.length - filteredVideos.length} dopamine traps were intercepted.
          </Text>
          <View style={styles.statusBadgeRow}>
            <LiquidPill label="Productive Only" />
            <LiquidPill label="No Shorts" />
          </View>
        </LiquidGlassPanel>

        {filteredVideos.map((video) => (
          <LiquidGlassPanel key={video.id} style={styles.videoCard}>
            {playingVideoId === video.videoId ? (
              <View style={styles.thumbnailPlaceholder}>
                <YoutubePlayer
                  height={180}
                  play={true}
                  videoId={video.videoId}
                  onChangeState={(state: string) => {
                    if (state === 'ended') {
                      setPlayingVideoId(null);
                    }
                  }}
                />
              </View>
            ) : (
              <Pressable onPress={() => togglePlaying(video.videoId)}>
                <LiquidGlassPanel style={styles.thumbnailPlaceholder}>
                  <View style={styles.playIcon}>
                    <MaterialCommunityIcons color="#FFFFFF" name="play" size={32} />
                  </View>
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{video.duration}</Text>
                  </View>
                  {video.type === 'Productive' && (
                    <View style={styles.productiveTag}>
                      <Text style={styles.productiveTagText}>PRODUCTIVE</Text>
                    </View>
                  )}
                </LiquidGlassPanel>
              </Pressable>
            )}
            <View style={styles.videoInfo}>
              <Text numberOfLines={2} style={styles.videoTitle}>{video.title}</Text>
              <View style={styles.videoMeta}>
                <Text style={styles.channelName}>{video.channel}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.viewsText}>{video.views}</Text>
              </View>
            </View>
          </LiquidGlassPanel>
        ))}
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiModeBox: {
    alignItems: 'center',
    gap: 4,
  },
  aiModeLabel: {
    color: Colors.light.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: Colors.light.text,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    marginTop: 2,
  },
  searchContainer: {
    marginTop: 20,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '500',
  },
  categoryRow: {
    paddingHorizontal: 4,
    gap: 10,
    height: 44,
    marginBottom: 20,
  },
  categoryChip: {
    height: 38,
  },
  chipInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: '100%',
  },
  chipText: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '600',
  },
  videoList: {
    gap: 16,
  },
  aiStatusCard: {
    padding: 16,
    gap: 12,
    backgroundColor: 'rgba(0, 103, 79, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 103, 79, 0.1)',
  },
  aiStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aiStatusTitle: {
    color: '#00674F',
    fontSize: 16,
    fontWeight: '700',
  },
  aiStatusDesc: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  videoCard: {
    padding: 12,
    gap: 12,
  },
  thumbnailPlaceholder: {
    height: 180,
    backgroundColor: Colors.light.track,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  playIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  productiveTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#00674F',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  productiveTagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  videoInfo: {
    gap: 4,
  },
  videoTitle: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  videoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  channelName: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  metaDot: {
    color: Colors.light.muted,
    fontSize: 13,
  },
  viewsText: {
    color: Colors.light.muted,
    fontSize: 13,
  },
});
