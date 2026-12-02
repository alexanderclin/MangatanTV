import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/modules/browse/browse_screen.dart';
import 'package:mangayomi/modules/browse/providers/browse_initial_tab_provider.dart';
import 'package:mangayomi/modules/more/settings/browse/providers/browse_state_provider.dart';
import 'package:mangayomi/utils/platform_utils.dart';

/// Optional setup tasks. Each opens the normal settings page, so returning to
/// this guide keeps the other tasks available without resetting any choice.
class SetupGuideScreen extends ConsumerWidget {
  const SetupGuideScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: const Text('Set up Mangatan')),
    body: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 720),
        child: ListView(
          padding: EdgeInsets.all(isTv ? 32 : 16),
          children: [
            Text(
              'Set up the features you use. You can skip any item and return here from Settings.',
              style: Theme.of(context).textTheme.bodyLarge,
            ),
            const SizedBox(height: 20),
            _task(
              context,
              Icons.extension_outlined,
              'Repositories',
              'Add or manage extension repositories.',
              '/browseS',
              autofocus: isTv,
            ),
            _task(
              context,
              Icons.extension_outlined,
              'Install extensions',
              'Install an extension to add sources.',
              '/browse',
              onTap: () => _browseExtensions(context, ref),
            ),
            _task(
              context,
              Icons.subtitles_outlined,
              'Jimaku subtitles',
              'Add your Jimaku API key and choose subtitle behavior.',
              '/playerSubtitles',
            ),
            _task(
              context,
              Icons.menu_book_outlined,
              'Yomitan dictionaries',
              'Get a recommended dictionary or import a ZIP.',
              '/dictionary',
            ),
            _task(
              context,
              Icons.bookmark_add_outlined,
              'Tracking',
              'Connect the services you use to track progress.',
              '/track',
            ),
            _task(
              context,
              Icons.sync_outlined,
              'Sync',
              'Choose a sync provider and connect another device.',
              '/sync',
            ),
            _task(
              context,
              Icons.style_outlined,
              'Anki',
              'Configure decks, cards, and export.',
              '/ankiSettings',
            ),
            _task(
              context,
              Icons.school_outlined,
              'Renshuu',
              'Set up vocabulary export.',
              '/renshuuSettings',
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: () => _browseExtensions(context, ref, replace: true),
              child: const Text('Done — browse extensions'),
            ),
          ],
        ),
      ),
    ),
  );

  Widget _task(
    BuildContext context,
    IconData icon,
    String title,
    String subtitle,
    String route, {
    VoidCallback? onTap,
    bool autofocus = false,
  }) => Card(
    child: ListTile(
      autofocus: autofocus,
      leading: Icon(icon),
      title: Text(title),
      subtitle: Text(subtitle),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap ?? () => context.push(route),
    ),
  );

  void _browseExtensions(
    BuildContext context,
    WidgetRef ref, {
    bool replace = false,
  }) {
    final type = ItemType.values.firstWhere(
      (type) => ref.read(extensionsRepoStateProvider(type)).isNotEmpty,
      orElse: () => isTv ? ItemType.anime : ItemType.manga,
    );
    ref
        .read(browseInitialTabProvider.notifier)
        .request(BrowseTab(type, BrowseTabKind.extensions));
    if (replace) {
      context.go('/browse');
    } else {
      context.push('/browse');
    }
  }
}
