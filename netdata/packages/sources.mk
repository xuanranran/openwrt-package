# SPDX-License-Identifier: GPL-2.0-only

NETDATA_SQLITE_SOURCE:=sqlite-src-3530400.zip
NETDATA_EBPF_SOURCE:=netdata-ebpf-co-re-glibc-v1.8.0.3.tar.xz

define Download/netdata-sqlite
  FILE:=$(NETDATA_SQLITE_SOURCE)
  URL:=https://www.sqlite.org/2026
  HASH:=d18fa15aec74d8c17e1463f861095adc01b5ad190256acb4f91d22f0368d232b
endef
$(eval $(call Download,netdata-sqlite))

define Download/netdata-ebpf-core
  FILE:=$(NETDATA_EBPF_SOURCE)
  URL:=https://github.com/netdata/ebpf-co-re/releases/download/v1.8.0.3
  HASH:=c7021075168c35e266783de0e2aa1ab0edacc69b717d48d4741e4d211bf37606
endef
ifneq ($(CONFIG_PACKAGE_netdata-plugin-ebpf),)
$(eval $(call Download,netdata-ebpf-core))
endif

PKG_BUILD_DEPENDS+=NETDATA_FEED_TOOLCHAINS:tcl/host
CMAKE_OPTIONS+= \
	-DSQLITE_SOURCE_ARCHIVE=$(DL_DIR)/$(NETDATA_SQLITE_SOURCE) \
	-DEBPF_CORE_SOURCE_ARCHIVE=$(DL_DIR)/$(NETDATA_EBPF_SOURCE) \
	-DNETDATA_HOST_CC:STRING="$(HOSTCC)" \
	-DNETDATA_HOST_CFLAGS:STRING="$(HOST_CFLAGS)" \
	-DNETDATA_HOST_LDFLAGS:STRING="$(HOST_LDFLAGS)"
