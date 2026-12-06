import 'dart:async';

import 'package:mangayomi/services/mining/jiten_reader_service.dart';
import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

class JitenReaderSettingsScreen extends StatefulWidget {
  const JitenReaderSettingsScreen({super.key});

  @override
  State<JitenReaderSettingsScreen> createState() =>
      _JitenReaderSettingsScreenState();
}

class _JitenReaderSettingsScreenState extends State<JitenReaderSettingsScreen> {
  final _settings = JitenReaderSettings.instance;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    unawaited(_settings.initialize());
  }

  Future<void> _change(Future<void> Function() operation) async {
    setState(() => _busy = true);
    try {
      await operation();
    } on JitenReaderException catch (error) {
      if (mounted) _showMessage(error.message);
    } catch (_) {
      if (mounted) _showMessage('Could not save Jiten Reader settings.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _connect() async {
    final token = await showDialog<String>(
      context: context,
      builder: (_) => const _JitenKeyDialog(),
    );
    if (token == null || !mounted) return;
    await _change(() => _settings.connect(token));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Jiten Reader')),
    body: ListenableBuilder(
      listenable: _settings,
      builder: (context, _) => ListView(
        children: [
          ListTile(
            title: Text(
              _settings.connected ? 'Replace API key' : 'Connect Jiten',
            ),
            subtitle: Text(
              _settings.connected
                  ? 'Account connected'
                  : 'Use a key from your Jiten account settings',
            ),
            leading: const Icon(Icons.key),
            onTap: _busy ? null : _connect,
          ),
          for (final surface in JitenSurface.values)
            SwitchListTile(
              title: Text(switch (surface) {
                JitenSurface.epub => 'Use Jiten Reader for EPUBs',
                JitenSurface.manga => 'Use Jiten Reader for manga',
                JitenSurface.anime => 'Use Jiten Reader for anime',
              }),
              subtitle: Text(switch (surface) {
                JitenSurface.epub => 'EPUB text is sent to Jiten for parsing.',
                JitenSurface.manga =>
                  'Recognized manga text is sent to Jiten for parsing.',
                JitenSurface.anime => 'Japanese subtitles and recognized on-screen text are sent to Jiten for parsing.',
              }),
              value: _settings.enabledFor(surface),
              onChanged: !_busy && _settings.connected
                  ? (value) => _change(
                      () => _settings.setEnabled(value, surface: surface),
                    )
                  : null,
            ),
          SwitchListTile(
            title: const Text('Highlight sentences with one unknown word'),
            value: _settings.highlightIPlusOne,
            onChanged: !_busy && JitenSurface.values.any(_settings.enabledFor)
                ? (value) =>
                      _change(() => _settings.setHighlightIPlusOne(value))
                : null,
          ),
          if (_settings.connected)
            ListTile(
              title: const Text('Disconnect Jiten'),
              onTap: _busy ? null : () => _change(_settings.disconnect),
            ),
          if (_busy) const LinearProgressIndicator(),
        ],
      ),
    ),
  );
}

class _JitenKeyDialog extends StatefulWidget {
  const _JitenKeyDialog();

  @override
  State<_JitenKeyDialog> createState() => _JitenKeyDialogState();
}

class _JitenKeyDialogState extends State<_JitenKeyDialog> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AlertDialog(
    title: const Text('Jiten API key'),
    content: TextField(
      controller: _controller,
      autofocus: true,
      obscureText: true,
      autocorrect: false,
      enableSuggestions: false,
      decoration: const InputDecoration(labelText: 'API key'),
      onSubmitted: (key) => Navigator.pop(context, key),
    ),
    actions: [
      TextButton(
        onPressed: () => launchUrl(
          Uri.https('jiten.moe', '/settings'),
          mode: LaunchMode.externalApplication,
        ),
        child: const Text('Get a key'),
      ),
      TextButton(
        onPressed: () => Navigator.pop(context),
        child: const Text('Cancel'),
      ),
      FilledButton(
        onPressed: () => Navigator.pop(context, _controller.text),
        child: const Text('Connect'),
      ),
    ],
  );
}
