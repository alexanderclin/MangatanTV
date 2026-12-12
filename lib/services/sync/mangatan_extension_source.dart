import 'dart:convert';

import 'package:fixnum/fixnum.dart';
import 'package:mangayomi/eval/mihon/bridge_protocol.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/modules/more/data_and_storage/providers/proto/BackupSource.pb.dart';
import 'package:mangayomi/services/sync/mihon_backup_source_resolver.dart';

const _portablePrefix = 'mangatan-extension:';

/// Mangayomi catalog IDs are assigned by the extension index. Keep them in a
/// separate namespace from the Android source IDs used in Chimahon's file.
bool isMangatanExtensionIdentity(String? identity) =>
    identity?.startsWith(_portablePrefix) ?? false;

bool isMangatanExtensionSource(Source? source, ItemType type) =>
    source != null &&
    source.id != null &&
    source.id != 0 &&
    source.itemType == type &&
    source.isLocal != true &&
    (source.sourceCodeLanguage == SourceCodeLanguage.dart ||
        source.sourceCodeLanguage == SourceCodeLanguage.javascript) &&
    mihonSourceMetadata(source) == null;

int? mangatanExtensionCatalogId(Manga manga, Source? source) {
  final identity = manga.mihonSourceId;
  if (isMangatanExtensionIdentity(identity)) {
    final id = int.tryParse(identity!.substring(_portablePrefix.length));
    return id == 0 ? null : id;
  }
  if (identity != null || !isMangatanExtensionSource(source, manga.itemType)) {
    return null;
  }
  return source!.id;
}

BackupSource mangatanExtensionBackupSource(
  Manga manga,
  Source? source,
  int catalogId,
) {
  final catalogSource =
      source?.id == catalogId &&
          isMangatanExtensionSource(source, manga.itemType)
      ? source
      : null;
  return BackupSource(
    sourceId: Int64(catalogId),
    // Only portable display metadata is sent. The installed extension
    // supplies its own code and settings on each device.
    name: jsonEncode({
      'name': catalogSource?.name ?? manga.source ?? '',
      'language': catalogSource?.lang ?? manga.lang ?? '',
    }),
  );
}

ResolvedMihonBackupSource resolveMangatanExtensionBackupSource({
  required int catalogId,
  required ItemType itemType,
  required Iterable<BackupSource> backupSources,
  required Iterable<Source> localSources,
}) {
  final descriptor = backupSources
      .where((source) => source.sourceId.toInt() == catalogId)
      .firstOrNull;
  if (catalogId == 0 || descriptor == null) {
    throw const FormatException('Mangatan sync source identity is missing');
  }
  final Object? metadata;
  try {
    metadata = jsonDecode(descriptor.name);
  } on FormatException {
    throw const FormatException('Mangatan sync source metadata is invalid');
  }
  if (metadata is! Map<String, dynamic> ||
      metadata['name'] is! String ||
      metadata['language'] is! String) {
    throw const FormatException('Mangatan sync source metadata is invalid');
  }
  final local = localSources
      .where((source) => source.id == catalogId)
      .firstOrNull;
  if (local != null && !isMangatanExtensionSource(local, itemType)) {
    throw const FormatException(
      'Mangatan sync source ID conflicts with a local source',
    );
  }
  return ResolvedMihonBackupSource(
    nativeId: catalogId,
    portableIdentity: '$_portablePrefix$catalogId',
    // Keeping the catalog ID lets the title resolve immediately when the same
    // extension is installed later, even before the next sync.
    localId: catalogId,
    name: local?.name ?? metadata['name'] as String,
    language: local?.lang ?? metadata['language'] as String,
    installed:
        local?.isAdded == true && (local?.sourceCode?.isNotEmpty ?? false),
  );
}
