import 'package:mangayomi/eval/model/m_bridge.dart';
import 'package:mangayomi/services/mining/renshuu_service.dart';
import 'package:material_ui/material_ui.dart';

class RenshuuSettingsScreen extends StatefulWidget {
  const RenshuuSettingsScreen({super.key});

  @override
  State<RenshuuSettingsScreen> createState() => _RenshuuSettingsScreenState();
}

class _RenshuuSettingsScreenState extends State<RenshuuSettingsScreen> {
  final _store = const RenshuuSettingsStore();
  RenshuuExportSettings? _settings;
  bool _busy = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final settings = await _store.read();
      if (mounted) setState(() => _settings = settings);
    } catch (_) {
      botToast('Could not open your saved Renshuu settings.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _configure({required bool changeToken}) async {
    setState(() => _busy = true);
    try {
      final token = changeToken ? await _askForToken() : _settings?.token;
      if (token == null || token.isEmpty || !mounted) return;
      final options = await RenshuuService(token: token).destinations();
      if (!mounted) return;
      if (options.isEmpty) {
        botToast('Create a vocabulary list or schedule in Renshuu first.');
        return;
      }
      final destination = await showDialog<RenshuuDestination>(
        context: context,
        builder: (context) => SimpleDialog(
          title: const Text('Renshuu destination'),
          children: [
            for (final (index, destination) in options.indexed)
              ListTile(
                autofocus: index == 0,
                title: Text(destination.name),
                subtitle: Text(
                  destination.type == RenshuuDestinationType.list
                      ? 'List'
                      : 'Schedule',
                ),
                onTap: () => Navigator.pop(context, destination),
              ),
          ],
        ),
      );
      if (destination == null || !mounted) return;
      final settings = RenshuuExportSettings(token, destination);
      await _store.write(settings);
      if (mounted) setState(() => _settings = settings);
    } on RenshuuException catch (error) {
      botToast(error.message, second: 4);
    } catch (_) {
      botToast('Could not save your Renshuu settings.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<String?> _askForToken() async {
    var value = '';
    return showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Renshuu API token'),
        content: TextField(
          onChanged: (text) => value = text.trim(),
          onSubmitted: (_) => Navigator.pop(context, value),
          obscureText: true,
          autofocus: true,
          autocorrect: false,
          enableSuggestions: false,
          decoration: const InputDecoration(
            labelText: 'Token from your Renshuu account settings',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, value),
            child: const Text('Continue'),
          ),
        ],
      ),
    );
  }

  Future<void> _disconnect() async {
    setState(() => _busy = true);
    try {
      await _store.clear();
      if (mounted) setState(() => _settings = null);
    } catch (_) {
      botToast('Could not remove the saved Renshuu token.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final settings = _settings;
    return Scaffold(
      appBar: AppBar(title: const Text('Renshuu')),
      body: ListView(
        children: [
          ListTile(
            title: Text(
              settings == null ? 'Connect Renshuu' : 'Replace API token',
            ),
            subtitle: const Text(
              'Use the token from your Renshuu account settings.',
            ),
            leading: const Icon(Icons.key),
            enabled: !_busy,
            onTap: () => _configure(changeToken: true),
          ),
          if (settings != null) ...[
            ListTile(
              title: const Text('Vocabulary destination'),
              subtitle: Text(settings.destination.name),
              leading: const Icon(Icons.playlist_add),
              enabled: !_busy,
              onTap: () => _configure(changeToken: false),
            ),
            ListTile(
              title: const Text('Disconnect Renshuu'),
              enabled: !_busy,
              onTap: _disconnect,
              leading: const Icon(Icons.link_off),
            ),
          ],
          if (_busy) const LinearProgressIndicator(),
        ],
      ),
    );
  }
}
