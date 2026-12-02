import 'package:flutter/services.dart';
import 'package:mangayomi/eval/model/m_bridge.dart';
import 'package:mangayomi/services/mining/renshuu_service.dart';
import 'package:material_ui/material_ui.dart';

bool _exporting = false;

Future<bool> exportWordToRenshuu(
  BuildContext context, {
  required String expression,
  required String reading,
}) async {
  if (_exporting || expression.trim().isEmpty) return false;
  _exporting = true;
  try {
    final settings = await const RenshuuSettingsStore().read();
    if (settings == null) {
      botToast('Set up a Renshuu token and destination in Settings → Renshuu.');
      return false;
    }
    final service = RenshuuService(token: settings.token);
    final results = renshuuWordMatches(
      await service.search(expression.trim()),
      expression,
      reading,
    );
    if (results.isEmpty) {
      botToast('This word was not found in the Renshuu dictionary.');
      return false;
    }
    if (!context.mounted) return false;
    final word =
        results.length == 1 &&
            (results.single.expression == expression ||
                results.single.reading == expression)
        ? results.single
        : await showDialog<RenshuuWord>(
            context: context,
            builder: (context) => SimpleDialog(
              title: const Text('Choose the Renshuu word'),
              children: [
                for (final (index, word) in results.indexed)
                  ListTile(
                    autofocus: index == 0,
                    title: Text(word.label),
                    subtitle: word.definition.isEmpty
                        ? null
                        : Text(word.definition),
                    onTap: () => Navigator.pop(context, word),
                  ),
              ],
            ),
          );
    if (word == null) return false;
    final result = await service.addWord(word, settings.destination);
    botToast(
      result == RenshuuAddResult.added
          ? 'Added to Renshuu'
          : 'Already in the Renshuu list or schedule',
    );
    return true;
  } on RenshuuException catch (error) {
    botToast(error.message, second: 4);
    return false;
  } on PlatformException {
    botToast('Could not open your saved Renshuu settings.', second: 4);
    return false;
  } finally {
    _exporting = false;
  }
}
