import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageActionModal } from '../../components/chat/MessageActionModal';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { MessageComposer } from '../../components/chat/MessageComposer';
import { BackButton } from '../../components/ui/BackButton';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import {
  emitMarkSeen,
  emitSendMessage,
  emitTypingStart,
  emitTypingStop,
  isSocketConnected,
  joinConversationRoom,
  leaveConversationRoom,
} from '../../services/socketService';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchConversationById,
  markConversationRead,
} from '../../store/slices/conversationSlice';
import {
  deleteMessageThunk,
  editMessageThunk,
  fetchMessages,
  sendMessageThunk,
  toggleReactionThunk,
} from '../../store/slices/messageSlice';
import { setActiveConversationId } from '../../store/slices/realtimeSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { Message } from '../../types/message.types';
import type { ParsedApiError } from '../../utils/apiError';
import {
  getConversationDisplay,
  getPeerMember,
  isUserGroupAdmin,
} from '../../utils/conversationHelpers';
import {
  buildInvertedChatItems,
  type ChatFeedItem,
} from '../../utils/messageHelpers';

const EMPTY_BUCKET = {
  items: [] as Message[],
  nextCursor: null as string | null,
  hasMore: false,
  status: 'idle' as const,
  error: null as string | null,
};

const EMPTY_TYPING: Array<{ userId: string; userName: string }> = [];

export function ConversationDetailScreen({
  navigation,
  route,
}: AppScreenProps<'ConversationDetail'>) {
  const { conversationId } = route.params;
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector(state => state.auth.user);
  const conversation = useAppSelector(state =>
    state.conversation.items.find(c => c.id === conversationId),
  );
  const bucket = useAppSelector(
    state => state.message.byConversation[conversationId] ?? EMPTY_BUCKET,
  );
  const sendStatus = useAppSelector(state => state.message.sendStatus);
  const actionStatus = useAppSelector(state => state.message.actionStatus);
  const connectionStatus = useAppSelector(
    state => state.realtime.connectionStatus,
  );
  const typingUsers = useAppSelector(
    state => state.realtime.typingByConversation[conversationId] ?? EMPTY_TYPING,
  );
  const seenInfo = useAppSelector(
    state => state.realtime.seenByConversation[conversationId],
  );

  const [composerText, setComposerText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const flatListRef = useRef<FlatList<ChatFeedItem>>(null);
  const isTypingRef = useRef(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSeenMarkedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!conversation) {
      dispatch(fetchConversationById(conversationId));
    }
  }, [conversation, conversationId, dispatch]);

  useEffect(() => {
    dispatch(fetchMessages({ conversationId }));
  }, [conversationId, dispatch]);

  useEffect(() => {
    dispatch(setActiveConversationId(conversationId));

    if (connectionStatus === 'connected') {
      joinConversationRoom(conversationId);
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (isTypingRef.current) {
        emitTypingStop(conversationId);
        isTypingRef.current = false;
      }
      leaveConversationRoom(conversationId);
      dispatch(setActiveConversationId(null));
    };
  }, [connectionStatus, conversationId, dispatch]);

  useEffect(() => {
    if (conversation && (conversation.unreadCount ?? 0) > 0) {
      dispatch(markConversationRead(conversationId));
    }
  }, [conversation, conversationId, dispatch]);

  const latestMessage = bucket.items[bucket.items.length - 1];

  useEffect(() => {
    if (
      !currentUser ||
      !latestMessage ||
      latestMessage.sender.id === currentUser.id ||
      lastSeenMarkedRef.current === latestMessage.id
    ) {
      return;
    }

    lastSeenMarkedRef.current = latestMessage.id;
    if (isSocketConnected()) {
      emitMarkSeen({ conversationId, messageId: latestMessage.id });
    }
  }, [conversationId, currentUser, latestMessage]);

  const chatFeedItems = useMemo(
    () => buildInvertedChatItems(bucket.items),
    [bucket.items],
  );

  useEffect(() => {
    setShowScrollToBottom(false);
  }, [conversationId]);

  if (!currentUser || !conversation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingScreen}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const display = getConversationDisplay(conversation, currentUser.id);
  const peer = getPeerMember(conversation, currentUser.id);
  const isGroupAdmin =
    conversation.isGroup && isUserGroupAdmin(conversation, currentUser.id);

  const activeTyping = typingUsers.filter(u => u.userId !== currentUser.id);
  const typingText =
    activeTyping.length === 1
      ? `${activeTyping[0].userName} is typing...`
      : activeTyping.length > 1
        ? `${activeTyping.map(u => u.userName.split(' ')[0]).join(', ')} are typing...`
        : null;

  const stopTypingNow = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (isTypingRef.current) {
      emitTypingStop(conversationId);
      isTypingRef.current = false;
    }
  };

  const handleComposerChange = (value: string) => {
    setComposerText(value);

    if (editingMessage || !isSocketConnected()) {
      return;
    }

    if (!value.trim()) {
      stopTypingNow();
      return;
    }

    if (!isTypingRef.current) {
      emitTypingStart(conversationId);
      isTypingRef.current = true;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        emitTypingStop(conversationId);
        isTypingRef.current = false;
      }
    }, 2000);
  };

  const handleOpenInfo = () => {
    if (conversation.isGroup) {
      navigation.navigate('GroupInfo', { conversationId: conversation.id });
    } else if (peer) {
      navigation.navigate('UserProfile', {
        user: {
          ...peer.user,
          bio: null,
          createdAt: peer.joinedAt,
          updatedAt: peer.joinedAt,
        },
      });
    }
  };

  const handleLoadOlder = () => {
    if (!bucket.hasMore || !bucket.nextCursor || bucket.status !== 'idle') {
      return;
    }

    dispatch(
      fetchMessages({
        conversationId,
        cursor: bucket.nextCursor,
      }),
    );
  };

  const handleCancelContext = () => {
    if (editingMessage) {
      setComposerText('');
    }
    setReplyTo(null);
    setEditingMessage(null);
  };

  const handleSendOrEdit = async () => {
    const trimmed = composerText.trim();
    if (!trimmed) {
      return;
    }

    setActionError(null);
    stopTypingNow();

    if (editingMessage) {
      try {
        await dispatch(
          editMessageThunk({
            conversationId,
            messageId: editingMessage.id,
            content: trimmed,
          }),
        ).unwrap();
        setComposerText('');
        setEditingMessage(null);
      } catch (err) {
        setActionError((err as ParsedApiError).message);
      }
      return;
    }

    if (isSocketConnected()) {
      emitSendMessage({
        conversationId,
        content: trimmed,
        type: 'TEXT',
        ...(replyTo ? { replyToId: replyTo.id } : {}),
      });
      setComposerText('');
      setReplyTo(null);
      return;
    }

    try {
      await dispatch(
        sendMessageThunk({
          conversationId,
          payload: {
            content: trimmed,
            type: 'TEXT',
            ...(replyTo ? { replyToId: replyTo.id } : {}),
          },
        }),
      ).unwrap();
      setComposerText('');
      setReplyTo(null);
    } catch (err) {
      setActionError((err as ParsedApiError).message);
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    setActionError(null);
    try {
      await dispatch(
        toggleReactionThunk({
          conversationId,
          messageId,
          emoji,
          currentUser: { id: currentUser.id, name: currentUser.name },
        }),
      ).unwrap();
    } catch (err) {
      setActionError((err as ParsedApiError).message);
    }
  };

  const handleDeleteMessage = (message: Message) => {
    Alert.alert('Delete message', 'Delete this message for everyone?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setActionError(null);
          try {
            await dispatch(
              deleteMessageThunk({ conversationId, messageId: message.id }),
            ).unwrap();
          } catch (err) {
            setActionError((err as ParsedApiError).message);
          }
        },
      },
    ]);
  };

  const showSeenLabel =
    latestMessage &&
    latestMessage.sender.id === currentUser.id &&
    seenInfo &&
    seenInfo.messageId === latestMessage.id;

  const renderMessageArea = () => {
    if (bucket.status === 'loading' && bucket.items.length === 0) {
      return (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Loading messages...</Text>
        </View>
      );
    }

    if (bucket.items.length === 0) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptySubtitle}>
            Send the first message to start talking.
          </Text>
        </View>
      );
    }

    const handleListScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const shouldShow = event.nativeEvent.contentOffset.y > 220;
      if (shouldShow !== showScrollToBottom) {
        setShowScrollToBottom(shouldShow);
      }
    };

    return (
      <FlatList
        ref={flatListRef}
        data={chatFeedItems}
        inverted
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesList}
        onScroll={handleListScroll}
        scrollEventThrottle={16}
        onEndReached={handleLoadOlder}
        onEndReachedThreshold={0.35}
        ListHeaderComponent={
          showSeenLabel ? (
            <Text style={styles.seenLabel}>
              ✓✓ Seen{conversation.isGroup ? ` by ${seenInfo.seenBy.userName}` : ''}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) =>
          item.kind === 'date' ? (
            <View style={styles.dateDividerWrap}>
              <View style={styles.dateDividerPill}>
                <Text style={styles.dateDividerText}>{item.label}</Text>
              </View>
            </View>
          ) : (
            <MessageBubble
              message={item.message}
              isMine={item.message.sender.id === currentUser.id}
              isGroup={conversation.isGroup}
              currentUserId={currentUser.id}
              onLongPress={msg => {
                if (!msg.isDeleted) {
                  setSelectedMessage(msg);
                }
              }}
              onToggleReaction={handleToggleReaction}
            />
          )
        }
        ListFooterComponent={
          bucket.status === 'loadingMore' ? (
            <View style={styles.loadMoreIndicator}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : undefined
        }
      />
    );
  };

  const handleScrollToBottom = () => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setShowScrollToBottom(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />

          <Pressable style={styles.headerCenter} onPress={handleOpenInfo}>
            <UserAvatar
              name={display.title}
              avatar={display.avatar}
              size={40}
              showOnlineDot={display.showOnlineDot}
              isOnline={display.isOnline}
            />
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {display.title}
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {display.subtitle}
              </Text>
            </View>
          </Pressable>

          {conversation.isGroup || peer ? (
            <Pressable
              onPress={handleOpenInfo}
              style={({ pressed }) => [
                styles.infoBtn,
                pressed && styles.backPressed,
              ]}>
              <Text style={styles.infoBtnText}>
                {conversation.isGroup ? 'Group' : 'Info'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {bucket.error || actionError ? (
          <View style={styles.errorBox}>
            <FormErrorBanner message={actionError || bucket.error} />
          </View>
        ) : null}

        <View style={styles.flex}>
          {renderMessageArea()}
          {showScrollToBottom && bucket.items.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Scroll to latest messages"
              hitSlop={8}
              onPress={handleScrollToBottom}
              style={({ pressed }) => [
                styles.scrollBottomBtn,
                pressed && styles.scrollBottomPressed,
              ]}>
              <View style={styles.scrollBottomChevron} />
            </Pressable>
          ) : null}
        </View>

        {typingText ? (
          <View style={styles.typingStrip}>
            <Text style={styles.typingStripText}>{typingText}</Text>
          </View>
        ) : null}

        <MessageComposer
          text={composerText}
          onChangeText={handleComposerChange}
          onSend={handleSendOrEdit}
          isSending={sendStatus === 'loading' || actionStatus === 'loading'}
          replyTo={replyTo}
          editingMessage={editingMessage}
          onCancelContext={handleCancelContext}
        />
      </KeyboardAvoidingView>

      <MessageActionModal
        message={selectedMessage}
        currentUserId={currentUser.id}
        isGroupAdmin={isGroupAdmin}
        onClose={() => setSelectedMessage(null)}
        onSelectEmoji={handleToggleReaction}
        onReply={msg => {
          setEditingMessage(null);
          setReplyTo(msg);
        }}
        onEdit={msg => {
          setReplyTo(null);
          setEditingMessage(msg);
          setComposerText(msg.content);
        }}
        onDelete={handleDeleteMessage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  headerCenter: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerInfo: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  headerTyping: {
    color: colors.primary,
    fontWeight: '600',
  },
  infoBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoBtnText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    includeFontPadding: false,
  },
  errorBox: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  messagesList: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  seenLabel: {
    ...typography.caption,
    fontSize: 11,
    color: colors.primary,
    textAlign: 'right',
    marginTop: 2,
    marginBottom: 4,
  },
  loadMoreIndicator: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  dateDividerWrap: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  dateDividerPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateDividerText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    includeFontPadding: false,
  },
  scrollBottomBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 4,
  },
  scrollBottomPressed: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  scrollBottomChevron: {
    width: 9,
    height: 9,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.textPrimary,
    transform: [{ rotate: '45deg' }],
    marginBottom: 3,
  },
  typingStrip: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 4,
  },
  typingStripText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.primary,
    fontStyle: 'italic',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
