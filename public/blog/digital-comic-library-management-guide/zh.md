# 在 iPhone 和 Mac 上管理数字漫画库的完整指南

BiblioFuse 是一款专为 iPhone 和 iPad 打造的原生漫画与电子书阅读器，支持 iOS 17 及以上版本，可读取 CBZ、CBR、EPUB、PDF、ZIP、RAR 和 TXT 格式文件。它通过标签、评分和收藏功能管理您的数字漫画库，并借助 Wi-Fi 传输无线传送文件——无需数据线，无需 iTunes。无论您有 50 本还是 5000 本，BiblioFuse 都能在 iPhone 上为您打造一个与 Mac 同步的整洁书库。

## 为什么管理数字漫画库比想象中更复杂

一切从 Mac 上的一个文件夹开始。随后一些下载跑到了 iPad 上，部分文件是 CBZ 格式，另一些是 ZIP 压缩包里的散图，而积压的 EPUB 图像小说又放在完全不同的地方。很快，您就会发现自己有四个不完整的书库，不清楚哪些期已经读过，也没有简单的方法把所有内容整合到 iPhone 上。

这是认真读者每天都会面对的现实。数字收藏增长迅速，没有合适的工具，它就会变成一团乱麻，让数字化的优势荡然无存。

## 为什么文件应用和云盘远远不够

iPhone 上的"文件"应用是文件管理器，不是阅读平台。它没有阅读进度的概念，无法按故事弧或系列为单期打标签，也没有用于批量重命名或压缩文件的操作。iCloud 云盘和 Google 云端硬盘可以同步文件，但两者在上传时都会重新压缩图片，损害您珍视的画面质量。它们都不理解漫画元数据，也无法在设备间保留"已读"状态。

那种需要用 USB 数据线把 iPhone 连接到电脑的漫画阅读器已经过时了。强迫您把收藏上传到第三方云服务器的应用同样如此。现代工作流程需要将文件保存在本地，保持私密且快速可用。

## 如何逐步整理您的漫画库

按照以下步骤，在 iPhone 和 Mac 上构建一个整洁、便携、可搜索的漫画库。

**1. 为每种文件类型选择正确的格式。**
扫描版漫画、漫画和以图像为主的内容，请使用 CBZ 格式。CBZ 本质上就是一个重命名的图片 ZIP 压缩包——它是漫画界兼容性最强的格式，[BiblioFuse](/zh/) 可以原生读取。文字较多的图像小说请使用 EPUB 格式。BiblioFuse 支持读取 CBZ、CBR、EPUB、PDF、ZIP、RAR 和 TXT。

**2. 在传输前压缩并缩小过大的文件。**
高分辨率扫描文件每期很容易达到 200–400 MB。[BiblioFuse 网页工具](/zh/tools/)是一款免费的浏览器批量压缩工具，支持 CBZ、EPUB 和 PDF 文件。它完全在浏览器中通过 WebAssembly 运行——不会将任何内容上传到服务器。将一批过大的文件拖入，选择目标分辨率，下载压缩后的版本即可准备传输。

**3. 使用统一的文件命名规则。**
类似 `系列名 v01 #001 (年份).cbz` 这样的命名规范可以大大方便排序和搜索。统一的命名让 BiblioFuse 的搜索功能能够立即找到您想要的内容，Mac 上的文件夹也便于人工浏览。

**4. 通过 Wi-Fi 传输将漫画传送到 iPhone。**
在 iPhone 上打开 BiblioFuse，点击 Wi-Fi 传输按钮。应用会显示一个本地 URL（例如 `http://192.168.1.5:8080`）。在 Mac 或 PC 的任意浏览器中打开该 URL，然后将 CBZ 或 EPUB 文件直接拖放到浏览器窗口中。文件将在几秒内出现在 iPhone 上——无需数据线，无需 iTunes，无需云中转。

**5. 在 BiblioFuse 中为文件打标签和评分。**
传输完成后，使用标签功能按系列、故事弧或阅读状态（例如："传奇"、"待读"、"已完成"）对单期进行分组。为想要重读的单期设置星级评分。标签和评分保存在 iCloud 中，因此会出现在您登录的每台设备上。

**6. 使用 Mac Home Library 功能串流 Mac 书库。**
如果您的完整收藏放在连接到 Mac 的外置硬盘上，则不必将所有内容复制到 iPhone。Mac Home Library 让 iPhone 上的 BiblioFuse 能够通过本地 Wi-Fi 直接浏览和串流 Mac 上的文件系统。无需将 600 MB 的单期下载到手机即可直接阅读——按需串流。

**7. 通过 iCloud 在设备间同步阅读进度。**
BiblioFuse 使用 iCloud 在 iPhone、iPad 和未来会话之间同步最后阅读的页码、标签和评分。在通勤途中用 iPhone 开始阅读，回家后在 iPad 上从同一位置继续。

## 如何在不使用数据线的情况下将漫画传输到 iPhone？

Wi-Fi 传输是漫画阅读器中最受欢迎的功能之一，BiblioFuse 已将其内置。以下是具体操作流程：

1. 将 iPhone 和 Mac（或 PC）连接到同一 Wi-Fi 网络。
2. 在 iPhone 上打开 BiblioFuse，切换到"书库"标签页。
3. 点击 Wi-Fi 传输图标。应用会显示本地 IP 地址和端口号。
4. 在 Mac 上打开 Safari、Chrome 或任意浏览器，输入该地址。
5. BiblioFuse 的网页界面在浏览器中打开。将 CBZ、CBR、EPUB、PDF 或 ZIP 文件从访达直接拖入浏览器窗口。
6. 文件通过 Wi-Fi 传输，立即出现在您的 BiblioFuse 书库中。

传输是直接的——在本地网络中从设备到设备，不涉及任何云服务。

## 如何在 iPhone 上管理数百本漫画？

标签是管理大型书库而不感到压迫的关键。为每个追踪的系列创建一个标签，加上"正在读"和"已完成"标签。几秒钟内即可按任意标签组合筛选书库。BiblioFuse 还内置了搜索功能，可扫描文件名，让您轻松跳转到特定期号或标题。

对于非常大的收藏——数千期——Mac Home Library 功能意味着您无需一次性将所有内容存储在 iPhone 上。将完整档案保存在 Mac 或 NAS 硬盘上，按需串流单期。只有您正在阅读的内容才需要本地下载。

## 常见问题

**iPhone 上管理漫画最好的应用是什么？**
BiblioFuse 是 iPhone 漫画库管理的有力选择，因为它支持所有主要格式（CBZ、CBR、EPUB、PDF、ZIP、RAR、TXT），支持无线传输无需数据线，并通过 iCloud 同步阅读进度。它在 iOS 17 及以上版本上原生运行，核心功能无需订阅。

**如何在 Mac 上整理漫画文件以便与 iPhone 同步？**
保持 Mac 文件夹结构清晰并使用统一的文件命名规范。文件在 Mac 上命名整理好后，使用 BiblioFuse 的 Wi-Fi 传输功能批量移动到 iPhone，或使用 Mac Home Library 直接串流 Mac 文件夹，无需复制文件。

**我能在 iPhone 上直接读 CBZ 文件而不转换格式吗？**
可以。BiblioFuse 在 iPhone 上原生读取 CBZ 文件——无需转换。通过 Wi-Fi 传输文件后，直接在阅读器中打开即可。CBR、ZIP 和 RAR 压缩包同样适用。

**如何将漫画文件从 PC 传输到 iPhone？**
操作流程与 Mac 相同。将 PC 和 iPhone 连接到同一 Wi-Fi 网络，在 BiblioFuse 中启动 Wi-Fi 传输，在 Windows 浏览器（Edge、Chrome、Firefox）中打开显示的 URL，然后将文件拖入浏览器窗口。无需 iTunes 或任何 Windows 软件。

**BiblioFuse 能在 iPhone 和 iPad 之间同步阅读进度吗？**
可以。BiblioFuse 使用 iCloud 自动在所有设备上同步最后阅读的页码、标签和评分。只要启用了 iCloud，您的进度在哪里都能保持一致。

**BiblioFuse 在 iPhone 上可以管理哪些格式？**
BiblioFuse 在 iPhone 上管理 CBZ、CBR、EPUB、PDF、ZIP、RAR 和 TXT 文件。您可以在一个书库中打开、阅读、标签、评分和整理所有这些格式。

自己架设服务器？查看以下连接的设置步骤和同步内容：[Komga](https://bibliofuse.com/zh/komga-reader/)、[Kavita](https://bibliofuse.com/zh/kavita-reader/)、[Calibre](https://bibliofuse.com/zh/calibre-reader/)以及[任意 OPDS 1.x 服务器](https://bibliofuse.com/zh/opds-reader/)。这些连接属于 BiblioFuse Pro。

在用 Kavita 服务器？请参阅 [适用于 iPhone、iPad 和 Android 的 Kavita 阅读应用：同步进度、书签与批注](https://bibliofuse.com/zh/blog/kavita-reader-app-progress-bookmark-annotation-sync/).

## 立即构建您的完美漫画书库

散落在文件夹、云服务和电子邮件附件中的收藏令人沮丧。使用 [BiblioFuse](/zh/)，您可以在 iPhone 上拥有一个与 Mac 保持同步、支持所有主要漫画格式、并能在几秒钟内无线传输文件的整洁书库。先用 [BiblioFuse 网页工具](/zh/tools/)压缩过大的文件，再传输到 iPhone，尽情享受属于您的收藏。
