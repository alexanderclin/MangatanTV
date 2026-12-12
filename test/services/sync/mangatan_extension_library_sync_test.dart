import 'dart:ffi';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:isar_community/isar.dart';
import 'package:mangayomi/models/chapter.dart';
import 'package:mangayomi/models/history.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/modules/more/data_and_storage/providers/proto/BackupMihon.pb.dart';
import 'package:mangayomi/providers/storage_provider.dart';
import 'package:mangayomi/services/sync/chimahon_media_sync_selection.dart';
import 'package:mangayomi/services/sync/chimahon_pre_upload_safety_gate.dart';
import 'package:mangayomi/services/sync/chimahon_remote_recovery_store.dart';
import 'package:mangayomi/services/sync/chimahon_sync_codec.dart';
import 'package:mangayomi/services/sync/chimahon_sync_importer.dart';
import 'package:mangayomi/services/sync/cross_device_sync_storage.dart';
import 'package:mangayomi/services/sync/mangatan_extension_library_sync.dart';
import 'package:mangayomi/services/sync/mihon_backup_exporter.dart';

import '../../test_utils/isar_library.dart';

void main() {
  const codec = ChimahonSyncCodec();
  const time = 1790000000000;
  late Directory directory;
  late Isar phone;
  late Isar desktop;
  late _MemoryStorage drive;

  setUpAll(() async {
    await Isar.initializeIsarCore(
      libraries: {Abi.current(): await isarTestLibraryPath()},
    );
  });

  setUp(() async {
    directory = await Directory.systemTemp.createTemp(
      'extension-library-sync-',
    );
    phone = await Isar.open(
      appIsarSchemas,
      directory: directory.path,
      name: 'phone',
    );
    desktop = await Isar.open(
      appIsarSchemas,
      directory: directory.path,
      name: 'desktop',
    );
    drive = _MemoryStorage();
  });

  tearDown(() async {
    await desktop.close(deleteFromDisk: true);
    await phone.close(deleteFromDisk: true);
    await directory.delete(recursive: true);
  });

  MangatanExtensionLibrarySync sync(
    Isar database, {
    ChimahonMediaSyncSelection selected = const ChimahonMediaSyncSelection(),
  }) => MangatanExtensionLibrarySync(
    database: database,
    storage: drive,
    selection: () => selected,
    preUpload: ChimahonPreUploadSafetyGate(
      recoveryStore: FileChimahonRemoteRecoveryStore(
        Directory('${directory.path}/recovery'),
      ),
    ).check,
  );

  test(
    'transfers library, progress and removals between two devices',
    () async {
      final animeSource = _source(ItemType.anime, 71);
      final mangaSource = _source(ItemType.manga, 72);
      _addTitle(phone, animeSource, time, lastPageRead: '125000');
      _addTitle(phone, mangaSource, time, lastPageRead: '8');

      final nativeProjection = const MihonBackupExporter().export(
        mangas: phone.mangas.where().findAllSync(),
        categories: const [],
        chapters: phone.chapters.where().findAllSync(),
        histories: phone.historys.where().findAllSync(),
        sources: phone.sources.where().findAllSync(),
        epubBookProgress: const [],
      );
      expect(nativeProjection.backupAnime, isEmpty);
      expect(nativeProjection.backupManga, isEmpty);

      await sync(phone).synchronize(uploadOnly: false);
      final uploaded = codec.decode(drive.bytes!).backup;
      expect(uploaded.backupAnime.single.source.toInt(), 71);
      expect(uploaded.backupManga.single.source.toInt(), 72);
      expect(uploaded.backupNovels, isEmpty);
      expect(uploaded.backupSourcePreferences, isEmpty);

      // The recipient can keep the catalog ID and library progress even before
      // installing the extension. Sync must not install executable source code.
      await sync(desktop).synchronize(uploadOnly: false);
      expect(desktop.sources.countSync(), 0);
      expect(desktop.historys.countSync(), 2);
      final anime = desktop.mangas
          .filter()
          .itemTypeEqualTo(ItemType.anime)
          .findFirstSync()!;
      final manga = desktop.mangas
          .filter()
          .itemTypeEqualTo(ItemType.manga)
          .findFirstSync()!;
      expect(anime.sourceId, 71);
      expect(anime.favorite, isTrue);
      expect(
        desktop.chapters
            .filter()
            .mangaIdEqualTo(anime.id)
            .findFirstSync()!
            .lastPageRead,
        '125000',
      );
      expect(
        desktop.chapters
            .filter()
            .mangaIdEqualTo(manga.id)
            .findFirstSync()!
            .lastPageRead,
        '8',
      );

      desktop.writeTxnSync(() {
        desktop.sources.putSync(animeSource);
        final episode = desktop.chapters
            .filter()
            .mangaIdEqualTo(anime.id)
            .findFirstSync()!;
        desktop.chapters.putSync(
          episode
            ..lastPageRead = '250000'
            ..updatedAt = time + 10000,
        );
        desktop.mangas.putSync(
          manga
            ..favorite = false
            ..favoriteModifiedAt = (time + 10000) ~/ 1000,
        );
      });
      await sync(desktop).synchronize(uploadOnly: false);
      await sync(phone).synchronize(uploadOnly: false);
      expect(phone.mangas.countSync(), 2);
      final phoneAnime = phone.mangas
          .filter()
          .itemTypeEqualTo(ItemType.anime)
          .findFirstSync()!;
      final phoneManga = phone.mangas
          .filter()
          .itemTypeEqualTo(ItemType.manga)
          .findFirstSync()!;
      expect(
        phone.chapters
            .filter()
            .mangaIdEqualTo(phoneAnime.id)
            .findFirstSync()!
            .lastPageRead,
        '250000',
      );
      expect(phoneManga.favorite, isFalse);
    },
  );

  test(
    'Chimahon-only restore keeps titles belonging to the extension library',
    () async {
      final title = _addTitle(phone, _source(ItemType.anime, 86), time);
      const selection = ChimahonMediaSyncSelection();
      const importer = ChimahonSyncImporter();
      expect(
        importer.estimateAuthoritativeRemovals(
          backup: BackupMihon(),
          selection: selection,
          localSources: phone.sources.where().findAllSync(),
          localMangas: phone.mangas.where().findAllSync(),
          localChapters: phone.chapters.where().findAllSync(),
          downloadedChapterIds: const {},
          itemType: ItemType.anime,
        ),
        0,
      );
      importer.apply(
        database: phone,
        backup: BackupMihon(),
        authoritativeSelection: selection,
      );
      expect(phone.mangas.getSync(title.id!)?.favorite, isTrue);
    },
  );

  test(
    'disabled contributions leave the existing remote types intact',
    () async {
      _addTitle(phone, _source(ItemType.manga, 91), time);
      await sync(phone).synchronize(uploadOnly: true);
      _addTitle(desktop, _source(ItemType.anime, 92), time);
      await sync(
        desktop,
        selected: const ChimahonMediaSyncSelection(manga: false),
      ).synchronize(uploadOnly: false);
      final backup = codec.decode(drive.bytes!).backup;
      expect(backup.backupManga, hasLength(1));
      expect(backup.backupAnime, hasLength(1));
    },
  );
}

Source _source(ItemType type, int id) => Source(
  id: id,
  name: 'Fixture ${type.name} extension',
  lang: 'en',
  itemType: type,
  isAdded: true,
  sourceCode: '// local code',
)..sourceCodeLanguage = SourceCodeLanguage.javascript;

Manga _addTitle(
  Isar database,
  Source source,
  int time, {
  String lastPageRead = '1',
}) {
  final type = source.itemType;
  final manga = Manga(
    name: 'Fixture ${type.name} series',
    source: source.name,
    sourceId: source.id,
    lang: source.lang,
    link: '/title/${source.id}',
    author: '',
    artist: '',
    genre: const [],
    imageUrl: null,
    status: Status.ongoing,
    description: '',
    itemType: type,
    favorite: true,
    dateAdded: time,
    updatedAt: time,
  );
  database.writeTxnSync(() {
    database.sources.putSync(source);
    database.mangas.putSync(manga);
    final chapter = Chapter(
      mangaId: manga.id,
      name: type == ItemType.anime ? 'Episode 1' : 'Chapter 1',
      url: '/part/1',
      chapterNumber: 1,
      updatedAt: time,
      lastPageRead: lastPageRead,
    );
    database.chapters.putSync(chapter);
    database.historys.putSync(
      History(
        chapterId: chapter.id,
        mangaId: manga.id,
        itemType: type,
        date: time.toString(),
        updatedAt: time,
      ),
    );
  });
  return manga;
}

class _MemoryStorage implements CrossDeviceSyncStorage {
  Uint8List? bytes;
  int _revision = 0;

  @override
  ChimahonSyncWireFormat get wireFormat => ChimahonSyncWireFormat.gzipProtobuf;

  @override
  Future<RemoteSyncSnapshot?> download() async {
    final payload = bytes;
    if (payload == null) return null;
    return RemoteSyncSnapshot(
      bytes: payload,
      revision: '$_revision',
      isCompleteRecovery: true,
    );
  }

  @override
  Future<String?> upload(
    Uint8List payload, {
    String? expectedRevision,
    bool expectedAbsent = false,
  }) async {
    if (bytes == null ? !expectedAbsent : expectedRevision != '$_revision') {
      throw const SyncConflictException();
    }
    bytes = payload;
    return '${++_revision}';
  }
}
